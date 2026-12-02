"use client";

import { useRef, useState } from "react";
import { budgetRanges, projectTypes, studio } from "@/lib/content";
import { validateInquiry, type Inquiry, type InquiryErrors } from "@/lib/inquiry";
import { Arrow, NorthArrow, Sheet } from "./Drawing";
import { Mask } from "./Motion";

type Status = "idle" | "sending" | "sent" | "failed";

const FIELDS: (keyof Inquiry)[] = ["name", "email", "site", "projectType", "budget", "message"];

export function Contact() {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  const read = () => {
    const fd = new FormData(formRef.current!);
    return Object.fromEntries(fd.entries()) as Record<string, string>;
  };

  const revalidate = () => {
    if (!touched) return;
    setErrors(validateInquiry(read()).errors);
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    setServerError(null);
    const raw = read();
    const { errors: errs } = validateInquiry(raw);
    setErrors(errs);
    const first = FIELDS.find((f) => errs[f]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(raw),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: InquiryErrors; error?: string };
      if (res.ok && json.ok) {
        setStatus("sent");
        formRef.current?.reset();
        requestAnimationFrame(() => successRef.current?.focus());
        return;
      }
      if (json.errors) setErrors(json.errors);
      setServerError(json.error ?? "Something in the form needs another look.");
      setStatus("failed");
    } catch {
      setServerError("We couldn’t reach the studio. Check your connection, or email us directly.");
      setStatus("failed");
    }
  }

  const fieldProps = (name: keyof Inquiry) => ({
    id: `f-${name}`,
    name,
    className: "field",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `f-${name}-error` : undefined,
    onBlur: revalidate,
  });

  const Err = ({ name }: { name: keyof Inquiry }) =>
    errors[name] ? (
      <p id={`f-${name}-error`} className="field-error text-small">
        {errors[name]}
      </p>
    ) : null;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="flex min-h-svh flex-col justify-center py-24 md:py-32"
    >
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-4" data-reveal="up">
          <Sheet code="A-07" title="Inquiries" />
        </div>
        <div className="col-span-12 md:col-span-8">
          <h2 id="contact-title" className="text-h2" data-reveal="mask">
            <Mask>Tell us about the site.</Mask>
          </h2>
          <p
            className="mt-6 max-w-[46ch] text-lead leading-lead text-graphite"
            data-reveal="up"
            style={{ "--d": "150ms" } as React.CSSProperties}
          >
            A short note is enough. Where it is, what you want it to do, and when you want to start.
          </p>
        </div>

        <div className="col-span-12 md:col-span-7" data-reveal="up" style={{ "--d": "200ms" } as React.CSSProperties}>
          {status === "sent" ? (
            <div
              ref={successRef}
              tabIndex={-1}
              role="status"
              className="success-in neu crop p-8 outline-none md:p-10"
            >
              <p className="mono text-stone-ink">Received</p>
              <p className="mt-4 text-h3">Thank you. Your note is with the studio.</p>
              <p className="mt-4 max-w-[46ch] text-graphite">
                {studio.replyTime} If anything is urgent, write to{" "}
                <a className="text-link" href={`mailto:${studio.email}`}>
                  {studio.email}
                </a>
                .
              </p>
              <button type="button" className="btn mt-8" onClick={() => setStatus("idle")}>
                Send another <Arrow />
              </button>
            </div>
          ) : (
            <form
              ref={formRef}
              noValidate
              onSubmit={onSubmit}
              onChange={revalidate}
              aria-describedby="form-note"
              className="neu crop p-6 md:p-10"
            >
              <div className="grid grid-cols-1 gap-x-[var(--gutter)] gap-y-7 sm:grid-cols-2">
                <div>
                  <label htmlFor="f-name" className="field-label mono">
                    Name
                  </label>
                  <input {...fieldProps("name")} type="text" autoComplete="name" required />
                  <Err name="name" />
                </div>
                <div>
                  <label htmlFor="f-email" className="field-label mono">
                    Email
                  </label>
                  <input {...fieldProps("email")} type="email" autoComplete="email" inputMode="email" required />
                  <Err name="email" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="f-site" className="field-label mono">
                    Site location
                  </label>
                  <input
                    {...fieldProps("site")}
                    type="text"
                    autoComplete="address-level2"
                    placeholder="Town, region or address"
                    required
                  />
                  <Err name="site" />
                </div>
                <div>
                  <label htmlFor="f-projectType" className="field-label mono">
                    Project type
                  </label>
                  <select {...fieldProps("projectType")} defaultValue="" required>
                    <option value="" disabled>
                      Choose one
                    </option>
                    {projectTypes.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <Err name="projectType" />
                </div>
                <div>
                  <label htmlFor="f-budget" className="field-label mono">
                    Budget range
                  </label>
                  <select {...fieldProps("budget")} defaultValue="" required>
                    <option value="" disabled>
                      Choose one
                    </option>
                    {budgetRanges.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <Err name="budget" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="f-message" className="field-label mono">
                    Message
                  </label>
                  <textarea {...fieldProps("message")} rows={6} required />
                  <Err name="message" />
                </div>
                {/* Honeypot — hidden from people and assistive tech. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label htmlFor="f-company">Company</label>
                  <input id="f-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <button type="submit" className="btn btn-solid" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Send inquiry"} <Arrow />
                </button>
                <p id="form-note" className="mono text-stone-ink">
                  All fields are required.
                </p>
              </div>
              <div aria-live="polite" className="mt-4 min-h-6">
                {serverError && <p className="field-error text-small">{serverError}</p>}
              </div>
            </form>
          )}
        </div>

        <address
          className="title-block on-ink col-span-12 self-start p-6 not-italic md:col-span-4 md:col-start-9 md:p-8"
          data-reveal="up"
          style={{ "--d": "300ms" } as React.CSSProperties}
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <p className="mono text-stone">
              {studio.name}
              <span className="block text-bone">{studio.city}</span>
            </p>
            <NorthArrow className="shrink-0 text-bone" />
          </div>
          <dl className="rows">
            {[
              ["Email", <a key="e" className="text-link -my-3 [overflow-wrap:anywhere]" href={`mailto:${studio.email}`}>{studio.email}</a>],
              ["Studio", studio.address],
              ["Hours", <span key="h">{studio.hours.map((h) => <span key={h} className="block">{h}</span>)}</span>],
              ["Reply", studio.replyTime],
            ].map(([k, v]) => (
              <div key={k as string} className="grid grid-cols-[84px_1fr] gap-4 py-4" data-reveal="rule">
                <dt className="mono pt-1 text-stone">{k}</dt>
                <dd className="min-w-0 text-bone/85">{v}</dd>
              </div>
            ))}
          </dl>
        </address>
      </div>
    </section>
  );
}
