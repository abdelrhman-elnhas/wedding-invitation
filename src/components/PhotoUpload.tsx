"use client";

import { useState, FormEvent, ChangeEvent, useEffect } from "react";
import { Reveal } from "@/components/Reveal";

const MAX_FILES = 5;

export function PhotoUpload() {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    // Object URLs are a browser resource with a create/revoke lifecycle tied
    // to `files`; they can't be computed during render, so this is a genuine effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  function handleFilesChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length > MAX_FILES) {
      setErrorMessage(`Please choose at most ${MAX_FILES} photos at a time.`);
      setFiles(selected.slice(0, MAX_FILES));
    } else {
      setErrorMessage("");
      setFiles(selected);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "submitting") return;

    if (files.length === 0) {
      setErrorMessage("Please choose at least one photo.");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    try {
      const formData = new FormData();
      formData.set("name", name);
      formData.set("website", website);
      files.forEach((file) => formData.append("photos", file));

      const res = await fetch("/api/photos", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      setName("");
      setFiles([]);
    } catch {
      setStatus("error");
      setErrorMessage("Couldn't reach the server. Please check your connection and try again.");
    }
  }

  return (
    <section id="photos" className="bg-ink px-6 py-24 sm:py-32 text-ivory">
      <div className="mx-auto max-w-xl">
        <Reveal className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold-light">Capture the day</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">Share your photos</h2>
          <p className="mt-4 text-sm text-ivory/75">
            Got a great shot from the day? Share it with us — no account needed.
          </p>
        </Reveal>

        <Reveal delayMs={100}>
          {status === "success" ? (
            <div className="mt-10 rounded-sm border border-gold-light/50 bg-ivory/5 px-6 py-8 text-center">
              <p className="font-display text-2xl">Thank you!</p>
              <p className="mt-2 text-sm text-ivory/75">Your photos have been received.</p>
              <button
                onClick={() => setStatus("idle")}
                className="mt-5 text-xs uppercase tracking-[0.2em] text-gold-light hover:underline"
              >
                Upload more
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-5">
              {/* Honeypot */}
              <div className="absolute left-[-9999px] opacity-0" aria-hidden="true">
                <label htmlFor="photo-website">Leave this field empty</label>
                <input
                  id="photo-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="uploader-name" className="text-xs uppercase tracking-[0.2em] text-ivory/70">
                  Your name
                </label>
                <input
                  id="uploader-name"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full border-b border-gold-light/50 bg-transparent py-2 text-ivory outline-none focus:border-gold-light"
                  placeholder="Jane Doe"
                />
              </div>

              <div>
                <label htmlFor="photos" className="text-xs uppercase tracking-[0.2em] text-ivory/70">
                  Photos (up to {MAX_FILES}, 8MB each)
                </label>
                <input
                  id="photos"
                  type="file"
                  required
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/heic"
                  onChange={handleFilesChange}
                  className="mt-2 w-full text-sm text-ivory/85 file:mr-4 file:border file:border-gold-light/50 file:bg-transparent file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-[0.2em] file:text-ivory hover:file:bg-gold-light/10"
                />
              </div>

              {previews.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {previews.map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={src}
                      src={src}
                      alt={`Selected photo ${i + 1}`}
                      className="h-20 w-20 rounded-sm object-cover"
                    />
                  ))}
                </div>
              )}

              {errorMessage && <p className="text-sm text-red-300">{errorMessage}</p>}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="mt-2 border border-gold-light px-6 py-3 text-xs uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold-light hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                {status === "submitting" ? "Uploading..." : "Upload photos"}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
