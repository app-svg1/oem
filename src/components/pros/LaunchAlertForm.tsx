"use client";

import { useId, useState, type FormEvent } from "react";
import { forms } from "@/lib/site";
import s from "./ComingSoon.module.css";

type Status = "idle" | "submitting" | "success" | "error";
type Role = "Boat owner" | "Shop";

/**
 * The Find a pro launch alert (owner, 2026-12-21): a liquid-glass panel with a Boat owner / Shop switch and one email
 * field. Posts to the same Formspree form as the footer signup (forms.signup) with `role` and `list` fields, so the
 * owner can tell owners from shops. Until NEXT_PUBLIC_FORMSPREE_SIGNUP_ID is set it says nothing was sent; it never
 * shows a success it didn't get.
 */
export function LaunchAlertForm() {
  const base = `pro-alert-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const formId = forms.signup.trim();
  const connected = formId !== "";
  const [role, setRole] = useState<Role>("Boat owner");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!connected) {
      setStatus("error");
      setError("Nothing was sent: email alerts aren’t connected yet.");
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
      <div className={s.glass} role="status">
        <p className={s.done}>
          <span className={s.doneDot} aria-hidden="true" />
          You&rsquo;re on the list. We&rsquo;ll email you when the directory opens.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} aria-busy={status === "submitting"} className={s.glass}>
      <p className={s.formTitle}>Get told when it opens</p>
      <fieldset className={s.switch}>
        <legend className="sr-only">I am a</legend>
        {(["Boat owner", "Shop"] as const).map((r) => (
          <label key={r} className={s.switchOption} data-on={role === r || undefined}>
            <input
              type="radio"
              name="role"
              value={r}
              checked={role === r}
              onChange={() => setRole(r)}
              className="sr-only"
            />
            {r}
          </label>
        ))}
      </fieldset>
      <div className={`${s.field} bfb-field`}>
        <label htmlFor={`${base}-email`} className="sr-only">
          Email address
        </label>
        <input
          id={`${base}-email`}
          type="email"
          name="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder={role === "Shop" ? "shop@example.com" : "you@example.com"}
          aria-describedby={`${base}-note`}
          className={s.input}
        />
        <button type="submit" className={s.submit}>
          {status === "submitting" ? "Sending…" : "Notify me"}
          <span aria-hidden="true">&rarr;</span>
        </button>
      </div>
      <input type="hidden" name="list" value="Find a pro launch" />
      <input type="hidden" name="_subject" value={`Find a pro launch alert: ${role}`} />
      {/* Formspree honeypot: people never see or fill this. */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p id={`${base}-note`} aria-live="polite" className={error ? s.error : s.note}>
        {error ||
          (role === "Shop"
            ? "One email when listings open. Listing is free."
            : "One email when the directory opens.")}
      </p>
    </form>
  );
}
