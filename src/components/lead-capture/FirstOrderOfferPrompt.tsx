"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, X } from "lucide-react";
import {
  claimFirstOrderOffer,
  getFirstOrderOffer,
  type FirstOrderOffer,
} from "@/lib/api/lead-capture.api";
import { trackEvent } from "@/lib/analytics";

const STORAGE_KEY = "kankana-first-order-offer-seen";

const formatOffer = (offer: FirstOrderOffer) =>
  offer.discountType === "PERCENTAGE"
    ? offer.discountValue + "% off"
    : "₹" + offer.discountValue.toLocaleString("en-IN") + " off";

export default function FirstOrderOfferPrompt({ pathname }: { pathname: string }) {
  const [offer, setOffer] = useState<FirstOrderOffer | null>(null);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const openedRef = useRef(false);

  const excluded = [
    "/checkout", "/cart", "/login", "/register", "/wishlist",
    "/auth", "/order-success",
  ].some((path) => pathname === path || pathname.startsWith(path + "/"));

  const dismiss = useCallback(() => {
    setOpen(false);
    try { sessionStorage.setItem(STORAGE_KEY, "1"); } catch { /* storage may be unavailable */ }
  }, []);

  useEffect(() => {
    if (excluded) return;
    let active = true;
    let scrollTriggered = false;

    const showOffer = async () => {
      if (openedRef.current) return;
      try {
        if (sessionStorage.getItem(STORAGE_KEY)) return;
      } catch { /* continue without session storage */ }

      openedRef.current = true;
      try {
        const response = await getFirstOrderOffer();
        if (!active || !response.data) {
          openedRef.current = false;
          return;
        }
        setOffer(response.data);
        setOpen(true);
        trackEvent("view_promotion", {
          promotion_id: response.data.id,
          promotion_name: "First-order offer",
        });
      } catch {
        // A failed offer lookup must not block checkout or normal browsing.
        openedRef.current = false;
      }
    };

    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const onPointerLeave = (event: MouseEvent) => {
      if (!isCoarsePointer && event.clientY <= 0) void showOffer();
    };
    const onScroll = () => {
      if (!isCoarsePointer || scrollTriggered) return;
      const root = document.documentElement;
      const ratio = (window.scrollY + window.innerHeight) / Math.max(root.scrollHeight, 1);
      if (ratio >= 0.65) {
        scrollTriggered = true;
        void showOffer();
      }
    };

    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      active = false;
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [excluded, pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) dismiss();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, pending, dismiss]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!offer || !consent || !email.trim()) return;
    setPending(true);
    setError("");
    try {
      const response = await claimFirstOrderOffer({
        email: email.trim(),
        couponId: offer.id,
        consent: true,
      });
      if (!response.success) {
        setError(response.message || "We could not queue your offer. Please try again.");
        return;
      }
      setSent(true);
      try { sessionStorage.setItem(STORAGE_KEY, "1"); } catch {}
      trackEvent("generate_lead", {
        method: "email",
        lead_type: "first_order_offer",
        lead_source: "first_order_popup",
        promotion_id: offer.id,
      });
    } catch (cause) {
      const apiMessage = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(apiMessage || "We couldn't send this offer. Please try again.");
    } finally {
      setPending(false);
    }
  };

  if (excluded || !open || !offer) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget && !pending) dismiss(); }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="first-order-offer-title"
        className="relative w-full max-w-md rounded-t-3xl bg-[#fbf8f3] p-6 shadow-2xl sm:rounded-2xl sm:p-8"
      >
        <button type="button" onClick={dismiss} disabled={pending}
          aria-label="Close first-order offer"
          className="absolute right-4 top-4 rounded-full p-2 text-neutral-600 hover:bg-black/5 disabled:opacity-50">
          <X size={20} />
        </button>

        {sent ? (
          <div className="py-7 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-green-700" />
            <h2 className="mt-4 font-serif text-2xl text-[#4b202c]">Check your inbox</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">
              Your first-order offer email is queued for {email}. Check your inbox shortly. The coupon is subject to its stated terms and expiry.
            </p>
            <button type="button" onClick={dismiss}
              className="mt-6 rounded-full bg-[#5b2433] px-6 py-3 text-sm font-semibold text-white">
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a5965]">A welcome from Kankana Silks</p>
            <h2 id="first-order-offer-title" className="mt-3 pr-8 font-serif text-3xl leading-tight text-[#4b202c]">
              A first-order privilege
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">
              {offer.description || "An exclusive offer for eligible first-time customers."}
            </p>
            <div className="mt-5 rounded-2xl border border-[#e8ddd3] bg-white p-5 text-center">
              <p className="font-serif text-3xl font-semibold text-[#5b2433]">{formatOffer(offer)}</p>
              {offer.minOrderValue > 0 ? (
                <p className="mt-2 text-xs text-neutral-600">
                  On orders of ₹{offer.minOrderValue.toLocaleString("en-IN")} or more
                </p>
              ) : null}
              {offer.maxDiscountAmount ? (
                <p className="mt-1 text-xs text-neutral-500">
                  Maximum discount ₹{offer.maxDiscountAmount.toLocaleString("en-IN")}
                </p>
              ) : null}
              <p className="mt-2 text-[11px] text-neutral-500">
                Valid until {new Date(offer.validUntil).toLocaleDateString("en-IN")}
              </p>
            </div>
            <form onSubmit={submit} className="mt-5 space-y-3">
              <label htmlFor="first-order-email" className="sr-only">Email address</label>
              <input
                ref={inputRef}
                id="first-order-email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Your email address"
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#80505c]"
              />
              <label className="flex items-start gap-2 text-xs leading-5 text-neutral-600">
                <input type="checkbox" required checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="mt-1 accent-[#5b2433]" />
                I agree to receive this first-order offer by email. This does not subscribe me to marketing newsletters.
              </label>
              {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
              <button type="submit" disabled={pending || !consent}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5b2433] px-5 py-3.5 text-sm font-semibold text-white disabled:opacity-60">
                {pending ? <Loader2 size={17} className="animate-spin" /> : null}
                {pending ? "Sending offer…" : "Email me this offer"}
              </button>
            </form>
            <p className="mt-3 text-center text-[10px] leading-4 text-neutral-500">
              Eligibility is checked when you request the offer. Coupon terms apply.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
