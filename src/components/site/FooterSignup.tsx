"use client";

import { useId, useState, type FormEvent } from "react";
import { forms } from "@/lib/site";

type Status = "idle" | "submitting" | "success" | "error";

/**
 * The footer's email signup (.ffoot form in prototypes/tokens.css): a label line, a 44px navy-surface
 * field and a full-width orange "Sign up" under it. Posts to Formspree like SignupForm (forms.signup);
 * until that is set it says signup isn't connected yet and sends nothing. Never shows a success it didn't get.
 */
export function FooterSignup() {
  const inputId = `footer-email-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const noteId = `${inputId}-note`;
  const formId = forms.signup.trim();
  const connected = formId !== "";
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!connected) {
      setStatus("error");
      setError("Nothing was sent: email signup isn’t connected yet.");
      return;
    }
    if (status === "submitting") return;
    const form = e.currentTarget;
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch(`https://formspree.io/f/${encodeURIComponent(formId)}`, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        form.reset();
        setStatus("success");
        return;
      }
      setError("Something went wrong. Please try again.");
      setStatus("error");
    } catch {
      setError("Couldn’t reach the signup service. Check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p role="status" className="font-body text-[15px] text-paper">
        You&rsquo;re on the list. Thanks for signing up.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} aria-busy={status === "submitting"} className="grid gap-[10px]">
      <label htmlFor={inputId} className="font-body text-[15px] text-navy-muted">
        One email when a ranking changes. No spam.
      </label>
      <input
        id={inputId}
        type="email"
        name="email"
        required
        autoComplete="email"
        inputMode="email"
        placeholder="you@example.com"
        aria-describedby={error ? noteId : undefined}
        className="min-h-11 w-full min-w-0 rounded-md border border-navy-border bg-navy-surface px-[14px] font-body text-[16px] text-paper placeholder:text-navy-muted"
      />
      {/* Formspree honeypot: people never see or fill this. */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" className="inline-flex min-h-11 w-full items-center rounded-sm bg-accent px-[18px] font-body text-[15px] font-semibold text-on-accent transition-colors duration-150 ease-out hover:bg-fog">
        {status === "submitting" ? "Signing up…" : "Sign up"}
      </button>
      <p id={noteId} aria-live="polite" className="min-h-5 font-body text-[13px] leading-5 font-semibold text-accent">
        {error}
      </p>
    </form>
  );
}
