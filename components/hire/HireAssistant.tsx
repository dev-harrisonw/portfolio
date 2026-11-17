import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { budgetBands, services, timelines } from "@/data/content/services";

type Answers = {
  serviceId?: string;
  timeline?: string;
  budget?: string;
  details?: string;
  name?: string;
  email?: string;
};

const steps = ["type", "timeline", "budget", "contact"] as const;
const stepTitles: Record<(typeof steps)[number], string> = {
  type: "What are you after?",
  timeline: "When do you want it live?",
  budget: "Roughly what budget do you have in mind?",
  contact: "Where should I reply?",
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const chip =
  "rounded-full border px-4 py-2 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-fun-pink";
const input =
  "w-full rounded-lg bg-bg border border-fun-gray px-3 py-2.5 text-base sm:text-sm text-white outline-none focus:border-fun-pink";

function HireAssistant() {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ confirmationSent: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLParagraphElement>(null);
  const step = steps[stepIndex];
  const service = useMemo(() => services.find((s) => s.id === answers.serviceId), [answers.serviceId]);

  const summary = [
    answers.name ? `Name: ${answers.name}` : null,
    service ? `Project type: ${service.title}` : null,
    answers.timeline ? `Timeline: ${answers.timeline}` : null,
    answers.budget ? `Budget: ${answers.budget}` : null,
    answers.details ? `Notes: ${answers.details}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const mailto = `mailto:me@harrisonwarburton.com?subject=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(
    summary || "Hi Harrison, I'd like to talk about a project."
  )}`;

  const go = (index: number) => {
    setStepIndex(index);
    setError(null);
    // Move focus to the new question so keyboard and screen-reader users follow along.
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const choose = (patch: Partial<Answers>) => {
    setAnswers((a) => ({ ...a, ...patch }));
    go(stepIndex + 1);
  };

  const emailValid = EMAIL.test((answers.email || "").trim());

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!emailValid || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: answers.email,
          name: answers.name,
          service: service?.title,
          timeline: answers.timeline,
          budget: answers.budget,
          details: answers.details,
          summary,
          website: honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setSent({ confirmationSent: Boolean(data.confirmationSent) });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-xl border border-fun-pink/60 bg-black/20 p-5 md:p-7 text-left" role="status">
        <p className="text-2xl font-bold">Thanks{answers.name ? `, ${answers.name.split(" ")[0]}` : ""}! It&apos;s with me.</p>
        <p className="mt-2 text-fun-gray leading-relaxed">
          I&apos;ll reply to <span className="text-white">{answers.email}</span>
          {sent.confirmationSent ? ". A copy of your answers is on its way to your inbox." : "."}
        </p>
        <pre className="mt-5 rounded-lg bg-bg border border-fun-gray p-3 text-xs text-fun-gray whitespace-pre-wrap font-monospace">
          {summary}
        </pre>
        <p className="mt-5 text-sm text-fun-gray">
          While you wait,{" "}
          <Link href="/projects" className="text-fun-pink hover:underline">
            have a look at recent projects
          </Link>
          .
        </p>
      </div>
    );
  }

  const progress = ((stepIndex + 1) / steps.length) * 100;

  return (
    <form onSubmit={submit} className="rounded-xl border border-fun-gray bg-black/20 overflow-hidden text-left" noValidate>
      <div className="px-4 md:px-6 pt-4">
        <div className="flex items-center justify-between text-xs text-fun-gray">
          <span>
            Step {stepIndex + 1} of {steps.length}
          </span>
          {stepIndex > 0 && (
            <button type="button" onClick={() => go(stepIndex - 1)} className="text-fun-gray hover:text-white">
              ← Back
            </button>
          )}
        </div>
        <div className="mt-2 h-1 rounded-full bg-fun-gray-darker overflow-hidden" aria-hidden>
          <div className="h-full rounded-full bg-fun-pink transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="p-4 md:p-6 space-y-4">
        <p ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-none">
          {stepTitles[step]}
        </p>

        {step === "type" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {services.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => choose({ serviceId: item.id })}
                className={`rounded-lg border px-4 py-3 text-left transition-colors hover:border-fun-pink ${
                  answers.serviceId === item.id ? "border-fun-pink bg-fun-pink/10" : "border-fun-gray"
                }`}
              >
                <span className="font-semibold block">{item.title}</span>
                <span className="text-sm text-fun-gray">{item.blurb}</span>
              </button>
            ))}
          </div>
        )}

        {step === "timeline" && (
          <div className="flex flex-wrap gap-2">
            {timelines.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => choose({ timeline: item })}
                className={`${chip} ${answers.timeline === item ? "border-fun-pink text-fun-pink" : "border-fun-gray hover:border-fun-pink hover:text-fun-pink"}`}
              >
                {item}
              </button>
            ))}
          </div>
        )}

        {step === "budget" && (
          <>
            <div className="flex flex-wrap gap-2">
              {budgetBands.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => choose({ budget: item })}
                  className={`${chip} ${answers.budget === item ? "border-fun-pink text-fun-pink" : "border-fun-gray hover:border-fun-pink hover:text-fun-pink"}`}
                >
                  {item}
                </button>
              ))}
            </div>
            <p className="text-xs text-fun-gray">A rough idea is plenty. It helps me suggest something that fits.</p>
          </>
        )}

        {step === "contact" && (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs text-fun-gray">Your name (optional)</span>
                <input
                  className={`${input} mt-1`}
                  value={answers.name || ""}
                  autoComplete="name"
                  maxLength={120}
                  onChange={(e) => setAnswers((a) => ({ ...a, name: e.target.value }))}
                />
              </label>
              <label className="block">
                <span className="text-xs text-fun-gray">Email</span>
                <input
                  type="email"
                  required
                  className={`${input} mt-1`}
                  value={answers.email || ""}
                  autoComplete="email"
                  placeholder="you@company.com"
                  maxLength={254}
                  onChange={(e) => setAnswers((a) => ({ ...a, email: e.target.value }))}
                />
              </label>
            </div>
            <label className="block">
              <span className="text-xs text-fun-gray">Anything else I should know? (optional)</span>
              <textarea
                className={`${input} mt-1`}
                rows={4}
                maxLength={5000}
                value={answers.details || ""}
                placeholder="Goals, a site you like, must-haves, an existing site to replace…"
                onChange={(e) => setAnswers((a) => ({ ...a, details: e.target.value }))}
              />
            </label>
            {/* Hidden from people; bots that fill every field give themselves away. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden
            />
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={!emailValid || sending}
                className="rounded-full bg-fun-pink px-6 py-2.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-40"
              >
                {sending ? "Sending…" : "Send enquiry"}
              </button>
              <span className="text-xs text-fun-gray">Your details are only used to reply to you.</span>
            </div>
            {error && (
              <p className="text-sm text-red-400" role="alert">
                {error}. You can also{" "}
                <a href={mailto} className="underline">
                  send it by email
                </a>{" "}
                instead.
              </p>
            )}
          </div>
        )}
      </div>
    </form>
  );
}

export default HireAssistant;
