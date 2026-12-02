import { NextResponse } from "next/server";
import { validateInquiry } from "@/lib/inquiry";

export const runtime = "nodejs";

// Inquiries are validated here, then forwarded as JSON to INQUIRY_WEBHOOK_URL
// (Formspree, Slack/Teams incoming webhook, Zapier, or your own API).
// Without a webhook configured they are written to the server log, so local
// development works end to end. See README → Inquiry form.

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real people never fill this field.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const { data, errors } = validateInquiry(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const payload = { ...data, receivedAt: new Date().toISOString(), source: "website" };
  const webhook = process.env.INQUIRY_WEBHOOK_URL;

  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...payload,
          // Slack/Teams-style webhooks read `text`.
          text: `New inquiry from ${data.name} <${data.email}> — ${data.projectType}, ${data.site}, ${data.budget}\n\n${data.message}`,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    } catch (err) {
      console.error("[inquiry] delivery failed", err);
      return NextResponse.json(
        { ok: false, error: "We couldn’t send that just now. Please email us directly." },
        { status: 502 },
      );
    }
  } else {
    console.info("[inquiry] received (no INQUIRY_WEBHOOK_URL set)", payload);
  }

  return NextResponse.json({ ok: true });
}
