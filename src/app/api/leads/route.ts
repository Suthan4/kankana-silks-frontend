import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type LeadPayload = {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  interest?: unknown;
  message?: unknown;
  source?: unknown;
  pageUrl?: unknown;
  consent?: unknown;
  website?: unknown;
};

const text = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[+\d][\d\s()-]{7,19}$/;

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kankanasilks.com";
    if (origin && new URL(origin).origin !== new URL(siteUrl).origin) {
      return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    }

    const body = (await request.json()) as LeadPayload;

    // Honeypot: silently accept bot submissions without forwarding them.
    if (text(body.website, 120)) {
      return NextResponse.json({ success: true });
    }

    const name = text(body.name, 80);
    const phone = text(body.phone, 24);
    const email = text(body.email, 254).toLowerCase();
    const interest = text(body.interest, 80);
    const message = text(body.message, 1000);
    const source = text(body.source, 80) || "website";
    const pageUrl = text(body.pageUrl, 500);

    if (name.length < 2 || !phonePattern.test(phone)) {
      return NextResponse.json({ success: false, message: "Please enter a valid name and phone number." }, { status: 400 });
    }
    if (email && !emailPattern.test(email)) {
      return NextResponse.json({ success: false, message: "Please enter a valid email address." }, { status: 400 });
    }
    if (body.consent !== true) {
      return NextResponse.json({ success: false, message: "Please agree to be contacted about this enquiry." }, { status: 400 });
    }

    const webhookUrl = process.env.LEADS_WEBHOOK_URL;
    if (!webhookUrl) {
      return NextResponse.json(
        { success: false, message: "Lead notifications are not configured yet. Please contact us on WhatsApp." },
        { status: 503 },
      );
    }

    const payload = {
      event: "kankana_silks.lead.created",
      lead: {
        name,
        phone,
        email: email || null,
        interest: interest || "Personal shopping assistance",
        message: message || null,
        source,
        pageUrl,
        createdAt: new Date().toISOString(),
      },
      notificationEmail: process.env.LEADS_NOTIFICATION_EMAIL ?? "admin@kankanasilks.com",
    };

    const headers: Record<string, string> = { "content-type": "application/json" };
    if (process.env.LEADS_WEBHOOK_SECRET) {
      headers.authorization = `Bearer ${process.env.LEADS_WEBHOOK_SECRET}`;
    }

    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    if (!upstream.ok) {
      return NextResponse.json({ success: false, message: "We couldn't submit your enquiry. Please try WhatsApp." }, { status: 502 });
    }

    return NextResponse.json({ success: true, message: "Your enquiry has been received." }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: "Unable to submit your enquiry right now." }, { status: 500 });
  }
}
