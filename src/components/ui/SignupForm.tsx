"use client";

import { useId, useState, type FormEvent } from "react";
import { forms } from "@/lib/site";
import { buttonClasses } from "./Button";
import { cx } from "./cx";
import { CheckIcon } from "./icons";

type Status = "idle" | "submitting" | "success" | "error";

export type SignupFormProps = {
  /** Surface it sits on. "dark" = on navy (orange button). Default "light" (navy button). */
  tone?: "light" | "dark";
  /** id for the email input. */
  id?: string;
  /** Default "Sign up". */
  buttonLabel?: string;
  className?: string;
};

/**
 * Email signup. Posts to Formspree using forms.signup from src/lib/site.ts
 * (NEXT_PUBLIC_FORMSPREE_SIGNUP_ID). Until that's set it says signup isn't connected
 * yet and sends nothing; it never shows a success it didn't get.
 */
export function SignupForm({ tone = "light", id, buttonLabel = "Sign up", className }: SignupFormProps) {
  const autoId = useId();
  const inputId = id ?? `signup-${autoId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const noteId = `${inputId}-note`;
  const formId = forms.signup.trim();
  const connected = formId !== "";
  const dark = tone === "dark";

  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!connected) {
      // No form ID yet: say so plainly instead of pretending it worked.
      setStatus("error");
      setError("Nothing was sent: email signup isn\u2019t connected yet.");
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
      const data: unknown = await res.json().catch(() => null);
      const messages =
        data && typeof data === "object" && "errors" in data && Array.isArray(data.errors)
          ? data.errors
              .map((err: unknown) =>
                err && typeof err === "object" && "message" in err && typeof err.message === "string" ? err.message : "",
              )
              .filter(Boolean)
          : [];
      setError(messages.length ? messages.join(" ") : "Something went wrong. Please try again.");
      setStatus("error");
    } catch {
      setError("Couldn't reach the signup service. Check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className={cx("flex items-start gap-3", className)}>
        <span
          aria-hidden="true"
          className={cx(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center",
            dark ? "bg-orange text-navy" : "bg-navy text-white",
          )}
        >
          <CheckIcon size={16} />
        </span>
        <div>
          <p className={cx("font-display text-2xl font-bold uppercase leading-none", dark ? "text-white" : "text-navy")}>
            You&rsquo;re on the list.
          </p>
          <p className={cx("mt-1.5 text-[15px]", dark ? "text-muted-on-navy" : "text-muted")}>
            Thanks for signing up.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} aria-busy={status === "submitting"} className={cx("w-full", className)}>
      <div className="min-w-0">
        <label htmlFor={inputId} className={cx("label mb-2.5 block", dark ? "text-muted-on-navy" : "text-muted")}>
          Email address
        </label>
        <div className="flex w-full gap-2">
          <input
            id={inputId}
            type="email"
            name="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            aria-describedby={noteId}
            className={cx(
              "h-12 min-w-0 flex-1 border bg-white px-4 text-base text-navy placeholder:text-muted md:h-14",
              dark ? "border-white" : "border-hairline hover:border-navy/40",
            )}
          />
          {/* Formspree honeypot: people never see or fill this. */}
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <button
            type="submit"
            className={buttonClasses(dark ? "primary" : "navy", "md", "h-12 shrink-0 md:h-14 md:px-7")}
          >
            {status === "submitting" ? "Signing up…" : buttonLabel}
          </button>
        </div>
      </div>

      <p
        id={noteId}
        aria-live="polite"
        className={cx(
          "mt-3 min-h-5 text-sm",
          error ? cx("font-semibold", dark ? "text-orange" : "text-orange-text") : dark ? "text-muted-on-navy" : "text-muted",
        )}
      >
        {error || (connected ? "" : "Email signup isn\u2019t connected yet, so this form can\u2019t send anything.")}
      </p>
    </form>
  );
}
