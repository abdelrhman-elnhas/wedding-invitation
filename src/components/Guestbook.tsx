"use client";

import { useState, FormEvent } from "react";
import { Reveal } from "@/components/Reveal";

const MAX_MESSAGE_LENGTH = 600;

export function Guestbook() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, kept empty by real users
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "submitting") return;

    setStatus("submitting");
    setErrorMessage("");

    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message, website }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      setName("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorMessage("Couldn't reach the server. Please check your connection and try again.");
    }
  }

  return (
    <section id="guestbook" className="bg-ivory px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-xl">
        <Reveal className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">Leave us a note</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl text-ink">Guestbook</h2>
          <p className="mt-4 text-sm text-ink-light">
            No account needed — just your name and a few words for the happy couple.
          </p>
        </Reveal>

        <Reveal delayMs={100}>
          {status === "success" ? (
            <div className="mt-10 rounded-sm border border-gold-light bg-white/60 px-6 py-8 text-center">
              <p className="font-display text-2xl text-ink">Thank you!</p>
              <p className="mt-2 text-sm text-ink-light">Your note has been received.</p>
              <button
                onClick={() => setStatus("idle")}
                className="mt-5 text-xs uppercase tracking-[0.2em] text-gold hover:underline"
              >
                Leave another note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-5">
              {/* Honeypot — hidden from real visitors via CSS, bots often fill it in anyway */}
              <div className="absolute left-[-9999px] opacity-0" aria-hidden="true">
                <label htmlFor="website">Leave this field empty</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="name" className="text-xs uppercase tracking-[0.2em] text-ink-light">
                  Your name
                </label>
                <input
                  id="name"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full border-b border-gold-light bg-transparent py-2 text-ink outline-none focus:border-gold"
                  placeholder="Jane Doe"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="message" className="text-xs uppercase tracking-[0.2em] text-ink-light">
                    Your message
                  </label>
                  <span className="text-xs text-ink-light/60">
                    {message.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="message"
                  required
                  rows={4}
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-2 w-full resize-none border-b border-gold-light bg-transparent py-2 text-ink outline-none focus:border-gold"
                  placeholder="Wishing you a lifetime of love..."
                />
              </div>

              {status === "error" && <p className="text-sm text-red-700">{errorMessage}</p>}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="mt-2 border border-gold px-6 py-3 text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-gold hover:text-ivory disabled:cursor-not-allowed disabled:opacity-50"
              >
                {status === "submitting" ? "Sending..." : "Send note"}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
