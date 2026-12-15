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

const cleanText = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json({ success: false, message: "Invalid request format." }, { status: 415 });
    }

    const origin = request.headers.get("origin");
    const allowedOrigins = new Set([
      new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kankanasilks.com").origin,
      "https://kankanasilks.com",
    ]);
    if (origin) {
      let normalizedOrigin = "";
      try { normalizedOrigin = new URL(origin).origin; } catch { /* invalid origin */ }
      if (!allowedOrigins.has(normalizedOrigin)) {
        return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
      }
    }

    const rawBody = await request.text();
    if (rawBody.length > 12_000) {
      return NextResponse.json({ success: false, message: "Enquiry is too large." }, { status: 413 });
    }

    let body: LeadPayload;
    try { body = JSON.parse(rawBody) as LeadPayload; }
    catch { return NextResponse.json({ success: false, message: "Invalid request body." }, { status: 400 }); }

    // Honeypot: acknowledge automated submissions without forwarding them.
    if (cleanText(body.website, 120)) {
      return NextResponse.json({ success: true, message: "Your enquiry has been received." }, { status: 201 });
    }

    const name = cleanText(body.name, 80);
    const phone = cleanText(body.phone, 24);
    const email = cleanText(body.email, 254).toLowerCase();
    const interest = cleanText(body.interest, 80) || "Personal saree assistance";
    const message = cleanText(body.message, 1000);
    const source = cleanText(body.source, 80) || "website";
    const pageUrl = cleanText(body.pageUrl, 500);

    const normalizedPhone = phone.replace(/[\s()-]/g, "");
    if (name.length < 2 || !/^\+?[0-9]{8,15}$/.test(normalizedPhone)) {
      return NextResponse.json({ success: false, message: "Please enter a valid name and phone number." }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, message: "Please enter a valid email address." }, { status: 400 });
    }
    if (body.consent !== true) {
      return NextResponse.json({ success: false, message: "Please agree to be contacted about this enquiry." }, { status: 400 });
    }

    const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
    if (!apiBase) {
      console.error("NEXT_PUBLIC_API_URL is not configured for lead submission.");
      return NextResponse.json({ success: false, message: "Enquiry service is temporarily unavailable." }, { status: 503 });
    }

    const upstream = await fetch(`${apiBase}/leads`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        name, phone: normalizedPhone, email, interest, message,
        source, pageUrl, consent: true, website: "",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    const result = await upstream.json().catch(() => null) as { success?: boolean; message?: string } | null;
    if (!upstream.ok || !result?.success) {
      const status = upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502;
      return NextResponse.json({
        success: false,
        message: result?.message || "We couldn't submit your enquiry. Please try again.",
      }, { status });
    }

    return NextResponse.json({ success: true, message: "Your enquiry has been received." }, { status: 201 });
  } catch (error) {
    console.error("Lead submission proxy failed", error);
    return NextResponse.json({ success: false, message: "Unable to submit your enquiry right now." }, { status: 500 });
  }
}
