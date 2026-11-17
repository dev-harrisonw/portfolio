import Page from "@/components/utility/Page";
import Link from "next/link";
import HireAssistant from "@/components/hire/HireAssistant";
import QuickQuestion from "@/components/hire/QuickQuestion";
import { hire, services } from "@/data/content/services";
import { testimonials } from "@/data/content/home";

export default function HirePage() {
  const examples = services.filter((s) => s.example);

  return (
    <Page
      currentPage="Hire"
      meta={{
        title: "Start a project",
        desc: "Tell me about your website or web app. A few quick questions, and I'll reply by email with next steps.",
      }}
    >
      <div className="max-w-5xl mx-auto px-1 sm:px-5 py-12 md:py-16 text-left">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-fun-pink text-sm uppercase tracking-widest mb-3">Hire</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Let&apos;s get your project live.</h1>
          <p className="text-fun-gray text-lg leading-relaxed">
            WordPress sites, custom web apps and online stores, designed and built by me. Answer a few quick questions and
            I&apos;ll come back to you with next steps.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-4">
            <HireAssistant />
            <QuickQuestion />
            <p className="text-sm text-fun-gray">
              Prefer email?{" "}
              <a href="mailto:me@harrisonwarburton.com" className="text-fun-pink hover:underline">
                me@harrisonwarburton.com
              </a>
            </p>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-fun-gray p-5">
              <p className="font-semibold">How it works</p>
              <ol className="mt-4 space-y-4">
                {hire.process.map((item, i) => (
                  <li key={item.title} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fun-pink/15 text-xs font-bold text-fun-pink">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{item.title}</span>
                      <span className="block text-sm text-fun-gray">{item.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 border-t border-fun-gray pt-4 text-xs text-fun-gray">{hire.replyNote}</p>
            </div>

            <div className="rounded-xl border border-fun-gray p-5">
              <p className="font-semibold">Recent work like this</p>
              <ul className="mt-3 space-y-2">
                {examples.map((s) => (
                  <li key={s.id} className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-fun-gray">{s.title}</span>
                    <Link href={s.example!.href} className="shrink-0 text-fun-pink hover:underline">
                      {s.example!.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <section className="mt-16">
          <h2 className="text-2xl font-bold mb-5">What clients say</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="rounded-xl border border-fun-gray p-5">
                <blockquote className="text-sm italic leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-3 text-xs text-fun-gray">
                  <span className="font-monospace text-fun-pink">{t.name}</span>
                  {t.job ? ` · ${t.job}` : ""}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mt-16 max-w-3xl">
          <h2 className="text-2xl font-bold mb-5">Questions</h2>
          <div className="divide-y divide-fun-gray border-y border-fun-gray">
            {hire.faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-fun-gray transition-transform group-open:rotate-45 text-xl leading-none" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-fun-gray leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </Page>
  );
}
