import React, { useState } from "react";

/** A one-off question to the assistant, for visitors who aren't ready to fill in the enquiry. */
function QuickQuestion() {
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const ask = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    setReply(null);
    try {
      const res = await fetch("/api/hire/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      const data = await res.json();
      setReply(data.reply || data.error || "No reply");
    } catch {
      setReply("Couldn't reach the assistant right now. The form above or email works too.");
    }
    setLoading(false);
  };

  return (
    <details className="group rounded-xl border border-fun-gray bg-black/20 text-left">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="font-semibold">Not sure what you need?</span>
          <span className="block text-xs text-fun-gray">Ask a quick question first. An AI assistant answers.</span>
        </span>
        <span className="text-fun-gray transition-transform group-open:rotate-45 text-xl leading-none" aria-hidden>
          +
        </span>
      </summary>
      <form onSubmit={ask} className="space-y-3 border-t border-fun-gray p-4">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={2}
          maxLength={2000}
          placeholder="e.g. Can you add online bookings to my existing site?"
          className="w-full rounded-lg bg-bg border border-fun-gray px-3 py-2 text-base sm:text-sm text-white outline-none focus:border-fun-pink"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="rounded-full border border-fun-pink text-fun-pink px-4 py-2 text-sm font-bold hover:bg-fun-pink hover:text-white transition-colors disabled:opacity-40"
        >
          {loading ? "Thinking…" : "Ask"}
        </button>
        {reply && (
          <p className="rounded-lg bg-bg border border-fun-gray p-3 text-sm text-white/90 whitespace-pre-wrap" aria-live="polite">
            {reply}
          </p>
        )}
      </form>
    </details>
  );
}

export default QuickQuestion;
