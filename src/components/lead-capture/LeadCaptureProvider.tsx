"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  MessageCircle,
  X,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  trackGenerateLead,
  trackWhatsAppClick,
} from "@/lib/marketing/lead-events";

const STORAGE_KEY = "kankana-lead-intent-dismissed";
const WHATSAPP_PHONE =
  process.env.NEXT_PUBLIC_STORE_PHONE?.trim() || "+91 63649 45568";

type Props = { pathname: string };
const makeWhatsAppUrl = (message: string) => {
  const phone = WHATSAPP_PHONE.replace(/\D/g, "");
  return phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
    : undefined;
};

export default function LeadCaptureProvider({ pathname }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState("Personal saree assistance");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [error, setError] = useState("");

  // The floating assistance CTA is intentionally limited to the
  // homepage and informational/legal pages. Keep it off shopping flows
  // such as product details, cart, checkout, wishlist and account pages.
  const allowedRoutes = new Set([
    "/",
    "/about-us",
    "/contact-us",
    "/faq",
    "/return-policy",
    "/cancellation-policy",
    "/shipping-policy",
    "/privacy-policy",
    "/terms-and-conditions",
    "/product-details-appearance",
  ]);
  const isAllowedPage = allowedRoutes.has(pathname);

  // Keep the floating lead CTA above the fixed mobile navigation only on
  // routes where that navigation is actually rendered by Header.
  const isMobileBottomNavigationVisible =
    !pathname.startsWith("/my-account") &&
    !(
      pathname.match(/^\/[^/]+\/[^/]+$/) &&
      !pathname.startsWith("/shop/") &&
      !pathname.startsWith("/my-account")
    ) &&
    !pathname.match(/^\/shop\/[^/]+$/);

  const dismiss = useCallback(() => {
    setOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  }, []);

  useEffect(() => {
    if (!isAllowedPage) return;
    let fired = false;
    const show = () => {
      if (fired) return;
      try {
        if (sessionStorage.getItem(STORAGE_KEY)) return;
      } catch {}
      fired = true;
      setOpen(true);
    };
    const onMouseLeave = (event: MouseEvent) => {
      if (event.clientY <= 0) show();
    };
    let scrolled = false;
    const onScroll = () => {
      if (scrolled) return;
      const root = document.documentElement;
      const ratio =
        (window.scrollY + window.innerHeight) / Math.max(root.scrollHeight, 1);
      if (ratio >= 0.65) {
        scrolled = true;
        show();
      }
    };
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isAllowedPage, pathname]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          interest,
          message,
          consent,
          website,
          source: "lead_capture_popup",
          pageUrl: window.location.href,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Please try again.");
      setStatus("success");
      trackGenerateLead({
        method: "form",
        lead_type: interest,
        source: "lead_capture_popup",
      });
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {}
    } catch (cause) {
      setStatus("error");
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to submit your enquiry.",
      );
    }
  };

  if (!isAllowedPage) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Get personal saree assistance"
        className={`fixed right-4 z-[60] inline-flex items-center gap-2 rounded-full bg-[#5b2433] px-4 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-[#47202b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 md:bottom-5 ${isMobileBottomNavigationVisible ? "bottom-[calc(76px+env(safe-area-inset-bottom)+12px)]" : "bottom-5"}`}
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>Need help choosing?</span>
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) dismiss();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-capture-title"
            className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-[#faf7f2] p-6 shadow-2xl sm:rounded-2xl"
          >
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close enquiry form"
              className="absolute right-4 top-4 rounded-full p-2 text-neutral-600 hover:bg-black/5"
            >
              <X size={20} />
            </button>
            {status === "success" ? (
              <div className="py-8 text-center">
                <CheckCircle2
                  className="mx-auto mb-3 text-green-700"
                  size={38}
                />
                <h2 className="font-serif text-2xl text-[#4b202c]">
                  Thank you for your interest.
                </h2>
                <p className="mt-2 text-sm text-neutral-600">
                  Your enquiry has been received. Our team will get in touch.
                </p>
                <button
                  type="button"
                  onClick={dismiss}
                  className="mt-6 rounded-full bg-[#5b2433] px-6 py-3 text-sm text-white"
                >
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5965]">
                  Kankana Silks · Personal assistance
                </p>
                <h2
                  id="lead-capture-title"
                  className="mt-3 pr-8 font-serif text-3xl leading-tight text-[#4b202c]"
                >
                  Find a saree worth remembering.
                </h2>
                <p className="mt-2 text-sm leading-6 text-neutral-600">
                  Tell us what you are looking for. Our team can help with silk
                  types, occasions, colours and availability.
                </p>
                <form onSubmit={submit} className="mt-5 space-y-3">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    placeholder="Your name"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#80505c]"
                  />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    type="tel"
                    autoComplete="tel"
                    maxLength={24}
                    placeholder="WhatsApp phone number"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#80505c]"
                  />
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    placeholder="Email address (optional)"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#80505c]"
                  />
                  <select
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm"
                  >
                    <option>Personal saree assistance</option>
                    <option>Wedding / bridal saree</option>
                    <option>Silk type and authenticity</option>
                    <option>Product availability</option>
                    <option>Order and delivery question</option>
                  </select>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={1000}
                    rows={3}
                    placeholder="What are you looking for? (optional)"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm"
                  />
                  <div
                    className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
                    aria-hidden="true"
                  >
                    <label htmlFor="lead-website">Leave this field empty</label>
                    <input
                      id="lead-website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  <label className="flex items-start gap-2 text-xs leading-5 text-neutral-600">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      required
                      className="mt-1 accent-[#5b2433]"
                    />
                    I agree to be contacted by Kankana Silks about this enquiry
                    via phone, WhatsApp or email.
                  </label>
                  {error && (
                    <p role="alert" className="text-sm text-red-700">
                      {error}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5b2433] px-5 py-3.5 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {status === "loading" ? (
                      <Loader2 className="animate-spin" size={17} />
                    ) : null}
                    {status === "loading"
                      ? "Sending enquiry…"
                      : "Request personal assistance"}
                    {status !== "loading" ? <ArrowUpRight size={17} /> : null}
                  </button>
                  <p className="text-center text-[11px] text-neutral-500">
                    Prefer chatting?{" "}
                    <a
                      href={makeWhatsAppUrl(
                        "Hello Kankana Silks, I would like personal assistance choosing a silk saree.",
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackWhatsAppClick("exit_intent_modal")}
                      className="font-semibold text-[#5b2433] underline underline-offset-2"
                    >
                      Continue on WhatsApp
                    </a>
                  </p>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
