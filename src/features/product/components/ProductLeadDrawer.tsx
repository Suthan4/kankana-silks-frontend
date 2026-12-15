"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MessageCircle, X } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/api/product.api";
import { submitProductLead, type ProductLeadMode } from "@/lib/api/lead-capture.api";
import { trackEvent } from "@/lib/analytics";

type Props = {
  open: boolean;
  mode: ProductLeadMode;
  product: Product;
  variant?: ProductVariant | null;
  onClose: () => void;
};

const WHATSAPP_PHONE = process.env.NEXT_PUBLIC_STORE_PHONE || "";

function whatsappHref(product: Product, variant?: ProductVariant | null) {
  const phone = WHATSAPP_PHONE.replace(/\D/g, "");
  if (!phone) return "";
  const option = [variant?.color, variant?.size, variant?.fabric].filter(Boolean).join(", ");
  const message = "Hello Kankana Silks, I need help with " + product.name + (option ? " (" + option + ")" : "") + ".";
  return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
}

export default function ProductLeadDrawer({ open, mode, product, variant, onClose }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, pending]);

  useEffect(() => {
    if (open) {
      setSuccess(false);
      setError("");
      setConsent(false);
    }
  }, [open, mode, product.id, variant?.id]);

  if (!open) return null;

  const optionLabel = [variant?.color, variant?.size, variant?.fabric].filter(Boolean).join(" · ");
  const whatsappUrl = whatsappHref(product, variant);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!consent) {
      setError("Please agree to be contacted about this enquiry.");
      return;
    }
    if (mode === "availability" && !email.trim()) {
      setError("Enter your email address for the availability alert.");
      return;
    }
    if (mode === "assistance" && !email.trim() && !phone.trim()) {
      setError("Enter an email address or phone number so our team can contact you.");
      return;
    }

    setPending(true);
    setError("");
    try {
      await submitProductLead({
        product,
        variant,
        mode,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: message.trim(),
        consent: true,
      });
      trackEvent("generate_lead", {
        currency: "INR",
        method: "form",
        lead_type: mode === "availability" ? "product_availability" : "product_assistance",
        lead_source: "product_detail",
        item_id: product.id,
        item_name: product.name,
      });
      setSuccess(true);
    } catch (cause) {
      const responseMessage = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(responseMessage || "We couldn't send your request. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !pending) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="product-lead-title"
        className="relative max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-[#fbf8f3] shadow-2xl sm:rounded-2xl">
        <button type="button" onClick={onClose} disabled={pending} aria-label="Close product enquiry"
          className="absolute right-4 top-4 rounded-full p-2 text-neutral-600 hover:bg-black/5 disabled:opacity-50">
          <X size={20} />
        </button>
        <div className="border-b border-[#e9e1d8] px-6 pb-5 pt-7 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a5965]">Kankana Silks · Personal assistance</p>
          <h2 id="product-lead-title" className="mt-2 pr-10 font-serif text-3xl text-[#4b202c]">
            {mode === "availability" ? "Get a restock alert" : "Let's find the right saree"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            {mode === "availability"
              ? "We'll email you once this product or selected option is available again."
              : "Ask us about this saree, its details, styling or suitability for your occasion."}
          </p>
          <div className="mt-4 rounded-xl border border-[#e9e1d8] bg-white p-4">
            <p className="text-sm font-semibold text-neutral-900">{product.name}</p>
            {optionLabel ? <p className="mt-1 text-xs text-neutral-500">{optionLabel}</p> : null}
            <p className="mt-1 text-sm font-semibold text-[#5b2433]">
              ₹{Number(variant?.sellingPrice ?? variant?.price ?? product.sellingPrice).toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {success ? (
          <div className="px-6 py-10 text-center sm:px-8">
            <CheckCircle2 size={42} className="mx-auto text-green-700" />
            <h3 className="mt-4 font-serif text-2xl text-[#4b202c]">Thank you.</h3>
            <p className="mt-2 text-sm leading-6 text-neutral-600">
              {mode === "availability" ? "Your availability alert is saved. We'll email you when it is back in stock." : "Your product enquiry has been received. Our team will get in touch."}
            </p>
            <button type="button" onClick={onClose} className="mt-6 rounded-full bg-[#5b2433] px-6 py-3 text-sm font-semibold text-white">Continue browsing</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3 px-6 py-6 sm:px-8">
            {mode === "assistance" ? (
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80}
                autoComplete="name" placeholder="Your name (optional)"
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#80505c]" />
            ) : null}
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" maxLength={254}
              autoComplete="email" required={mode === "availability"} placeholder="Email address"
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#80505c]" />
            {mode === "assistance" ? (
              <input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" maxLength={24}
                autoComplete="tel" placeholder="Phone / WhatsApp number (optional)"
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#80505c]" />
            ) : null}
            {mode === "assistance" ? (
              <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} rows={3}
                placeholder="What would you like to know? (optional)"
                className="w-full resize-y rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#80505c]" />
            ) : null}
            <label className="flex items-start gap-2 text-xs leading-5 text-neutral-600">
              <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 accent-[#5b2433]" />
              {mode === "availability"
                ? "I agree to receive one email about this product's availability."
                : "I agree that Kankana Silks may contact me about this product enquiry by phone, WhatsApp or email."}
            </label>
            {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
            <button type="submit" disabled={pending}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5b2433] px-5 py-3.5 text-sm font-semibold text-white disabled:opacity-60">
              {pending ? <Loader2 size={17} className="animate-spin" /> : null}
              {pending ? "Sending…" : mode === "availability" ? "Notify me when available" : "Send product enquiry"}
            </button>
            {whatsappUrl ? (
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
                onClick={() => trackEvent("whatsapp_click", { lead_source: "product_detail", item_id: product.id })}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#d6c8bd] bg-white px-5 py-3 text-sm font-semibold text-[#5b2433]">
                <MessageCircle size={17} /> Prefer WhatsApp? Chat with us
              </a>
            ) : null}
            <p className="text-center text-[11px] text-neutral-500">Your enquiry is separate from checkout. You can still buy directly on the website.</p>
          </form>
        )}
      </section>
    </div>
  );
}
