import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { emailLeadAlert, emailLeadConfirmation } from "@/lib/email";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || null);

const leadSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  name: optionalText(120),
  service: optionalText(120),
  timeline: optionalText(120),
  budget: optionalText(120),
  details: optionalText(5000),
  summary: optionalText(5000),
  /** Honeypot: a hidden field people never fill in. */
  website: z.string().optional(),
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const parsed = leadSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid enquiry" });
  }
  const { website, name, ...fields } = parsed.data;

  // Looks like a bot: answer as if it worked, but don't store or email anything.
  if (website) return res.status(201).json({ lead: { id: "ok" }, confirmationSent: false });

  try {
    // There's no name column, so the name rides along at the top of the details.
    const details = [name ? `Name: ${name}` : null, fields.details].filter(Boolean).join("\n\n") || null;
    const lead = await prisma.lead.create({ data: { ...fields, details }, select: { id: true } });

    const email = { id: lead.id, email: fields.email, name, service: fields.service, timeline: fields.timeline, budget: fields.budget, details: fields.details };
    const [alert, confirmation] = await Promise.allSettled([emailLeadAlert(email), emailLeadConfirmation(email)]);
    if (alert.status === "rejected") console.error("leads: alert email threw", alert.reason);
    const confirmationSent =
      confirmation.status === "fulfilled" && !confirmation.value.skipped && !("error" in confirmation.value && confirmation.value.error);

    return res.status(201).json({ lead, confirmationSent });
  } catch (error) {
    console.error("leads: failed to save", error);
    return res.status(500).json({ error: "Couldn't send your enquiry" });
  }
}
