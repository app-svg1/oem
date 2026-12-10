"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CheckIcon, buttonClasses } from "@/components/ui";
import { forms } from "@/lib/site";

type Status = "idle" | "submitting" | "success" | "error";

export type ShopFormProps = {
  /** The 22 departments, in order, for the "What do you work on?" checkboxes. */
  departments: { slug: string; name: string }[];
};

const inputClasses =
  "h-12 w-full min-w-0 rounded-sm border border-hairline bg-paper px-md font-body text-body-md text-ink placeholder:text-ink-muted";
const labelClasses = "font-label text-label-caps text-ink-muted uppercase";

function Field({
  id,
  label,
  required = false,
  hint,
  children,
  className,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-xs ${className ?? ""}`}>
      <label htmlFor={id} className={labelClasses}>
        {label}
        {required ? (
          <span className="text-accent-ink" aria-hidden="true">
            {" "}
            *
          </span>
        ) : (
          <span className="tracking-normal normal-case"> (optional)</span>
        )}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="font-body text-[13px] leading-5 text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

function choiceClasses(extra = "") {
  return `relative flex min-h-12 cursor-pointer items-center gap-sm rounded-sm border border-hairline bg-paper px-md py-sm font-body text-body-md text-ink transition-colors duration-150 ease-out hover:bg-fog has-[:checked]:border-navy has-[:checked]:bg-fog has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${extra}`;
}

/**
 * List-your-shop form. Posts to Formspree with forms.shop from src/lib/site.ts
 * (NEXT_PUBLIC_FORMSPREE_SHOP_ID). Until that is set it says so and sends nothing;
 * it never shows a success it didn't get.
 */
export function ShopForm({ departments }: ShopFormProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `${uid}-${name}`;
  const formId = forms.shop.trim();
  const connected = formId !== "";
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [sentPhone, setSentPhone] = useState("");
  const statusRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // The form is replaced by the confirmation: move focus there so it is read out and not lost.
  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    if (!connected) {
      setStatus("error");
      setError("Nothing was sent: this form isn’t connected yet. Please try again later.");
      statusRef.current?.focus();
      return;
    }
    const form = e.currentTarget;
    const data = new FormData(form);
    // One readable line for the checkbox group instead of repeated fields.
    const picked = data.getAll("departments").map(String);
    data.delete("departments");
    data.set("departments", picked.length ? picked.join(", ") : "None picked");
    const kind = String(data.get("request") ?? "");
    data.set("_subject", `${kind || "Listing request"}: ${String(data.get("business") ?? "").trim()}`);

    setStatus("submitting");
    setError("");
    try {
      const res = await fetch(`https://formspree.io/f/${encodeURIComponent(formId)}`, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setSentPhone(String(data.get("phone") ?? "").trim());
        form.reset();
        setStatus("success");
        return;
      }
      const body: unknown = await res.json().catch(() => null);
      const messages =
        body && typeof body === "object" && "errors" in body && Array.isArray(body.errors)
          ? body.errors
              .map((err: unknown) =>
                err && typeof err === "object" && "message" in err && typeof err.message === "string" ? err.message : "",
              )
              .filter(Boolean)
          : [];
      setError(messages.length ? `Nothing was sent: ${messages.join(" ")}` : "Nothing was sent. Something went wrong; please try again.");
      setStatus("error");
      statusRef.current?.focus();
    } catch {
      setError("Nothing was sent: we couldn’t reach the form service. Check your connection and try again.");
      setStatus("error");
      statusRef.current?.focus();
    }
  }

  if (status === "success") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-start gap-md rounded-md border border-hairline bg-fog p-lg outline-none sm:p-xl"
      >
        <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-sm bg-navy text-paper">
          <CheckIcon size={24} />
        </span>
        <h3 className="font-headline text-headline-md text-ink">Thanks. We have your details.</h3>
        <p className="max-w-[40rem] font-body text-body-md text-ink-muted">
          We&rsquo;ll call {sentPhone ? <span className="font-semibold text-ink tabular-nums">{sentPhone}</span> : "you"} to
          confirm before anything goes live. Nothing is published until we&rsquo;ve spoken.
        </p>
        <button type="button" onClick={() => setStatus("idle")} className={buttonClasses("outline", "md")}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} aria-busy={status === "submitting"} aria-describedby={id("note")} className="flex flex-col gap-xl">
      <p className="font-body text-body-md text-ink-muted">
        Fields marked{" "}
        <span className="font-semibold text-accent-ink" aria-hidden="true">
          *
        </span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>
      {/* Status line: not connected, or the error from the last try. */}
      <div
        ref={statusRef}
        tabIndex={-1}
        id={id("note")}
        aria-live="polite"
        className={
          error || !connected
            ? `rounded-md border px-lg py-md font-body text-body-md ${
                error ? "border-accent-ink bg-paper font-semibold text-accent-ink" : "border-hairline bg-fog text-ink-muted"
              }`
            : "hidden"
        }
      >
        {error || (connected ? "" : "This form isn’t connected yet, so it can’t send anything.")}
      </div>

      <fieldset className="flex flex-col gap-sm">
        <legend className={`${labelClasses} mb-xs`}>
          What&rsquo;s this about?<span className="text-accent-ink" aria-hidden="true"> *</span>
        </legend>
        <div className="grid grid-cols-1 gap-sm sm:grid-cols-2">
          <label className={choiceClasses()}>
            <input type="radio" name="request" value="New listing" required defaultChecked className="h-5 w-5 accent-navy" />
            A new listing
          </label>
          <label className={choiceClasses()}>
            <input type="radio" name="request" value="Update or claim a listing" className="h-5 w-5 accent-navy" />
            Update or claim a listing
          </label>
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
        <Field id={id("business")} label="Business name" required className="sm:col-span-2">
          <input id={id("business")} name="business" required autoComplete="organization" className={inputClasses} />
        </Field>
        <Field id={id("name")} label="Your name" required>
          <input id={id("name")} name="name" required autoComplete="name" className={inputClasses} />
        </Field>
        <Field id={id("phone")} label="Phone" required hint="We call this number to confirm the listing.">
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            aria-describedby={id("phone-hint")}
            className={inputClasses}
          />
        </Field>
        <Field id={id("email")} label="Email" required>
          <input id={id("email")} name="email" type="email" required autoComplete="email" className={inputClasses} />
        </Field>
        <Field id={id("city")} label="City" required>
          <input id={id("city")} name="city" required autoComplete="address-level2" className={inputClasses} />
        </Field>
        <Field
          id={id("area")}
          label="Service area"
          hint="Cities or areas you cover, e.g. Fort Lauderdale, Pompano Beach, Dania Beach."
          className="sm:col-span-2"
        >
          <input id={id("area")} name="service_area" aria-describedby={id("area-hint")} className={inputClasses} />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-sm">
        <legend className={`${labelClasses} mb-xs`}>
          How do you work?<span className="text-accent-ink" aria-hidden="true"> *</span>
        </legend>
        <div className="grid grid-cols-1 gap-sm sm:grid-cols-3">
          {[
            ["mobile", "Mobile", "I come to the boat"],
            ["shop", "Shop", "Boats come to me"],
            ["both", "Both", "Either way"],
          ].map(([value, label, note], i) => (
            <label key={value} className={choiceClasses()}>
              <input type="radio" name="type" value={value} required={i === 0} className="h-5 w-5 shrink-0 accent-navy" />
              <span className="flex flex-col leading-tight">
                <span className="font-semibold">{label}</span>
                <span className="text-[13px] leading-5 text-ink-muted">{note}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-sm">
        <legend className={`${labelClasses} mb-xs`}>
          What do you work on? <span className="tracking-normal normal-case">(pick all that apply)</span>
        </legend>
        <div className="grid grid-cols-1 gap-sm sm:grid-cols-2">
          {departments.map((d) => (
            <label key={d.slug} className={choiceClasses("min-h-11 py-xs")}>
              <input type="checkbox" name="departments" value={d.name} className="h-5 w-5 shrink-0 accent-navy" />
              {d.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-lg">
        <Field id={id("website")} label="Website">
          <input
            id={id("website")}
            name="website"
            inputMode="url"
            autoComplete="url"
            className={inputClasses}
          />
        </Field>
        <Field id={id("message")} label="Message" hint="Services you offer, or what to change on an existing listing.">
          <textarea
            id={id("message")}
            name="message"
            rows={5}
            aria-describedby={id("message-hint")}
            className="w-full min-w-0 rounded-sm border border-hairline bg-paper px-md py-sm font-body text-body-md text-ink"
          />
        </Field>
      </div>

      {/* Formspree honeypot: people never see or fill this. */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <div className="flex flex-col gap-md border-t border-hairline pt-lg sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-[28rem] font-body text-[13px] leading-5 text-ink-muted">
          We use these details only to check and publish your listing. Nothing goes live until we&rsquo;ve called you.
        </p>
        <button type="submit" className={buttonClasses("navy", "lg", "w-full sm:w-auto")}>
          {status === "submitting" ? "Sending…" : "Send listing details"}
        </button>
      </div>
    </form>
  );
}
