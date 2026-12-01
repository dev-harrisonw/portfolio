import prisma from "@/lib/prisma";
import { HttpError } from "@/lib/api";
import { getStripe, paymentsConfigured } from "@/lib/stripe";
import { siteUrl } from "@/lib/site";
import { voidInvoice } from "@/lib/invoicing/generate";
import { emailInvoice } from "@/lib/email";
import { logActivity } from "@/lib/activity";
import type { Invoice, InvoiceStatus } from "@prisma/client";
import type Stripe from "stripe";

const OPEN: InvoiceStatus[] = ["DRAFT", "SENT"];

function integrationId() {
  const suffix = Math.random().toString(36).slice(2, 10);
  return `invpay_${suffix}`;
}

async function ensureCustomer(client: { id: string; name: string; billingEmail: string; stripeCustomerId: string | null }) {
  if (client.stripeCustomerId) return client.stripeCustomerId;
  const customer = await getStripe().customers.create({
    email: client.billingEmail,
    name: client.name,
    metadata: { clientId: client.id },
  });
  await prisma.client.update({ where: { id: client.id }, data: { stripeCustomerId: customer.id } });
  return customer.id;
}

async function liveCheckoutUrl(sessionId: string | null) {
  if (!sessionId || !paymentsConfigured()) return null;
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.status === "open" && session.url) return { session, url: session.url };
  } catch {
    return null;
  }
  return null;
}

/**
 * Marks an invoice SENT, and emails it when asked. With Stripe set up it creates or reuses a
 * Checkout session for a card payment link; without it the invoice goes out for bank transfer
 * (the PDF carries the payment details) and `url` is null.
 */
export async function sendInvoice(invoiceId: string, opts: { email?: boolean } = {}): Promise<{ invoice: Invoice; url: string | null }> {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      client: {
        select: {
          id: true,
          name: true,
          billingEmail: true,
          billingAddress: true,
          hourlyRate: true,
          monthlyHours: true,
          billOverages: true,
          stripeCustomerId: true,
        },
      },
      lines: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!invoice) throw new HttpError(404, "Invoice not found");
  if (invoice.status === "VOID") throw new HttpError(409, "Voided invoices can't be sent");
  if (invoice.status === "PAID") throw new HttpError(409, "This invoice is already paid");
  if (!OPEN.includes(invoice.status)) throw new HttpError(409, "This invoice can't be sent");

  const notify = async (url: string | null, record: Invoice) => {
    if (!opts.email) return;
    try {
      await emailInvoice({
        invoice: { ...invoice, ...record, client: invoice.client },
        to: invoice.client.billingEmail,
        checkoutUrl: url,
      });
    } catch (error) {
      console.error("Invoice email failed", invoice.number, error);
    }
  };

  const markSent = async (url: string | null) => {
    const updated = await prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: "SENT", sentAt: invoice.sentAt ?? new Date(), checkoutUrl: url },
    });
    await notify(url, updated);
    await logActivity({
      type: "invoice.sent",
      message: `Sent ${updated.number} to ${invoice.client.name}`,
      href: `/admin/invoices/${updated.id}`,
      clientId: invoice.client.id,
    });
    return { invoice: updated, url };
  };

  if (!paymentsConfigured()) return markSent(null);

  const existing = await liveCheckoutUrl(invoice.stripeCheckoutSessionId);
  if (existing) return markSent(existing.url);

  const customer = await ensureCustomer(invoice.client);
  const origin = siteUrl();
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    customer,
    client_reference_id: invoice.id,
    metadata: { invoiceId: invoice.id, invoiceNumber: invoice.number },
    success_url: `${origin}/portal?paid=${invoice.id}`,
    cancel_url: `${origin}/portal`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: invoice.currency.toLowerCase(),
          unit_amount: invoice.total,
          product_data: {
            name: `Invoice ${invoice.number}`,
            description: invoice.kind === "STAGE" ? "Project payment" : "Period invoice",
          },
        },
      },
    ],
    integration_identifier: integrationId(),
  });
  if (!session.url) throw new HttpError(502, "Stripe did not return a checkout URL");

  const updated = await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      status: "SENT",
      sentAt: invoice.sentAt ?? new Date(),
      stripeCheckoutSessionId: session.id,
      checkoutUrl: session.url,
    },
  });
  await notify(session.url, updated);
  await logActivity({
    type: "invoice.sent",
    message: `Sent ${updated.number} to ${invoice.client.name}`,
    href: `/admin/invoices/${updated.id}`,
    clientId: invoice.client.id,
  });
  return { invoice: updated, url: session.url };
}

/** Email a payment reminder for a sent invoice. Reuses (or opens) Checkout when Stripe is set up. */
export async function remindInvoice(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      client: {
        select: {
          id: true,
          name: true,
          billingEmail: true,
          billingAddress: true,
          hourlyRate: true,
          monthlyHours: true,
          billOverages: true,
          stripeCustomerId: true,
        },
      },
      lines: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!invoice) throw new HttpError(404, "Invoice not found");
  if (invoice.status !== "SENT") throw new HttpError(409, "Only sent invoices can be reminded");

  let url = invoice.checkoutUrl;
  const live = await liveCheckoutUrl(invoice.stripeCheckoutSessionId);
  if (live?.url) url = live.url;
  if (!paymentsConfigured()) url = null;
  else if (!url) {
    const sent = await sendInvoice(invoiceId, { email: false });
    url = sent.url;
  }

  await emailInvoice({
    invoice: { ...invoice, client: invoice.client },
    to: invoice.client.billingEmail,
    checkoutUrl: url,
    reminder: true,
  });

  const updated = await prisma.invoice.update({
    where: { id: invoice.id },
    data: { remindedAt: new Date(), reminderCount: { increment: 1 }, checkoutUrl: url },
  });
  await logActivity({
    type: "invoice.reminded",
    message: `Reminded ${updated.number} · ${invoice.client.name}`,
    href: `/admin/invoices/${updated.id}`,
    clientId: invoice.client.id,
  });
  return updated;
}

async function setPaid(
  invoiceId: string,
  extra: { stripeCheckoutSessionId?: string; checkoutUrl?: string | null } = {}
) {
  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice || invoice.status === "VOID" || invoice.status === "PAID") return invoice;
  const [updated] = await prisma.$transaction([
    prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "PAID",
        paidAt: new Date(),
        ...(extra.stripeCheckoutSessionId ? { stripeCheckoutSessionId: extra.stripeCheckoutSessionId } : {}),
        ...(extra.checkoutUrl !== undefined ? { checkoutUrl: extra.checkoutUrl } : {}),
      },
    }),
    prisma.paymentStage.updateMany({ where: { invoiceId }, data: { status: "PAID" } }),
  ]);
  if (updated) {
    await logActivity({
      type: "invoice.paid",
      message: `Paid ${updated.number}`,
      href: `/admin/invoices/${updated.id}`,
      clientId: updated.clientId,
    });
  }
  return updated;
}

export async function fulfillCheckoutSession(session: Stripe.Checkout.Session) {
  if (session.payment_status === "unpaid") return;
  const invoiceId = session.metadata?.invoiceId || session.client_reference_id;
  if (!invoiceId) return;
  await setPaid(invoiceId, { stripeCheckoutSessionId: session.id, checkoutUrl: session.url });
}

/** Record an offline payment (bank transfer, cash) and close any open Checkout session. */
export async function markInvoicePaid(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) throw new HttpError(404, "Invoice not found");
  if (invoice.status === "VOID") throw new HttpError(409, "Voided invoices can't be marked paid");
  if (invoice.status === "PAID") return invoice;
  await expireCheckout(invoiceId);
  const paid = await setPaid(invoiceId);
  if (!paid) throw new HttpError(409, "This invoice can't be marked paid");
  return paid;
}

export async function expireCheckout(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    select: { stripeCheckoutSessionId: true },
  });
  if (!invoice?.stripeCheckoutSessionId || !process.env.STRIPE_SECRET_KEY) return;
  try {
    await getStripe().checkout.sessions.expire(invoice.stripeCheckoutSessionId);
  } catch {
    // Already expired, completed, or never opened.
  }
}

export async function voidInvoiceWithCheckout(invoiceId: string) {
  await expireCheckout(invoiceId);
  await voidInvoice(invoiceId);
}

/**
 * Permanently remove an invoice. Only void invoices qualify: voiding has already released the time
 * entries and payment stages, and a sent or paid invoice is a record that must stay.
 * Lines cascade; anything still pointing at the invoice is unlinked by the schema's SetNull.
 */
export async function deleteVoidInvoice(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    select: { id: true, number: true, status: true, clientId: true },
  });
  if (!invoice) throw new HttpError(404, "Not found");
  if (invoice.status !== "VOID") throw new HttpError(409, "Void the invoice first; only void invoices can be deleted");

  await prisma.invoice.delete({ where: { id: invoiceId } });
  await logActivity({
    type: "invoice.deleted",
    message: `Deleted void invoice ${invoice.number}`,
    clientId: invoice.clientId,
  });
}
