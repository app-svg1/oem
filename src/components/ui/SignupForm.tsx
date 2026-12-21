"use client";

import { useId, useState, type FormEvent } from "react";
import { forms } from "@/lib/site";
import { buttonClasses } from "./Button";
import { cx } from "./cx";
import { CheckIcon } from "./icons";

type Status = "idle" | "submitting" | "success" | "error";

export type SignupFormProps = {
  /** Surface it sits on. "dark" = the navy email band (orange button). Default "dark". */
  tone?: "light" | "dark";
  /** id for the email input. */
  id?: string;
  /** Default "Sign up". */
  buttonLabel?: string;
  /** Default "you@example.com". */
  placeholder?: string;
  /** "end" (default) pushes the field to the right on wide screens, as in the export's band. */
  align?: "start" | "end";
  className?: string;
};

/**
 * Email signup from the Field Studies export's navy band: 52px white input and attached-looking
 * orange "Sign up" button, both 4px radius. Posts to Formspree using forms.signup from
 * src/lib/site.ts (NEXT_PUBLIC_FORMSPREE_SIGNUP_ID). Until that is set it says signup isn't
 * connected yet and sends nothing; it never shows a success it didn't get.
 */
export function SignupForm({
  tone = "dark",
  id,
  buttonLabel = "Sign up",
  placeholder = "you@example.com",
  align = "end",
  className,
}: SignupFormProps) {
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
      setError("Couldn’t reach the signup service. Check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className={cx("flex items-center gap-md", className)}>
        <span
          aria-hidden="true"
          className={cx(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-sm",
            dark ? "bg-accent text-on-accent" : "bg-navy text-paper",
          )}
        >
          <CheckIcon size={20} />
        </span>
        <p className={cx("font-body text-body-md", dark ? "text-paper" : "text-ink")}>
          You&rsquo;re on the list. Thanks for signing up.
        </p>
      </div>
    );
  }

  const note = error || (connected ? "" : "Email signup isn’t connected yet, so this form can’t send anything.");

  return (
    <form onSubmit={onSubmit} aria-busy={status === "submitting"} className={cx("w-full", className)}>
      <div className={cx("flex w-full items-center gap-sm", align === "end" && "sm:justify-end")}>
        <label htmlFor={inputId} className="sr-only">
          Email address
        </label>
        <input
          id={inputId}
          type="email"
          name="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder={placeholder}
          aria-describedby={note ? noteId : undefined}
          className={cx(
            "h-[52px] w-full min-w-0 flex-1 rounded-sm bg-paper px-md font-body text-body-md text-ink placeholder:text-ink-muted sm:max-w-[360px]",
            dark ? "bfb-field-dark border-0" : "border border-hairline",
          )}
        />
        {/* Formspree honeypot: people never see or fill this. */}
        <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button type="submit" className={buttonClasses(dark ? "accent" : "navy", "lg")}>
          {status === "submitting" ? "Signing up…" : buttonLabel}
        </button>
      </div>
      <p
        id={noteId}
        aria-live="polite"
        className={cx(
          "mt-sm min-h-5 font-body text-[13px] leading-5",
          align === "end" && "sm:text-right",
          error ? (dark ? "font-semibold text-accent" : "font-semibold text-accent-ink") : dark ? "text-navy-muted" : "text-ink-muted",
        )}
      >
        {note}
      </p>
    </form>
  );
}
