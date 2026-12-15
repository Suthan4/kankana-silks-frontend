"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { scheduleCartRecovery, type CartRecoveryItemInput } from "@/lib/api/lead-capture.api";

type Props = {
  items: Array<{ productId?: string; variantId?: string | null; quantity: number; product?: { id?: string } }>;
  initialEmail?: string;
  initialName?: string;
};

export default function CartRecoveryOptIn({ items, initialEmail = "", initialName = "" }: Props) {
  const [email, setEmail] = useState(initialEmail);
  const [name, setName] = useState(initialName);
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [scheduled, setScheduled] = useState(false);

  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
    if (initialName) setName(initialName);
  }, [initialEmail, initialName]);

  const schedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    try {
      const cartItems: CartRecoveryItemInput[] = items
        .map((item) => ({
          productId: String(item.productId ?? item.product?.id ?? ""),
          variantId: item.variantId ? String(item.variantId) : undefined,
          quantity: Number(item.quantity),
        }))
        .filter((item) => /^\d+$/.test(item.productId) && Number.isInteger(item.quantity) && item.quantity > 0);
      if (!cartItems.length) throw new Error("Your cart items couldn't be saved. Please refresh and try again.");
      const result = await scheduleCartRecovery({ email: email.trim(), name: name.trim(), consent: true, cartItems });
      setScheduled(true);
      setMessage(result.message || "Your one-time cart reminder is scheduled.");
    } catch (cause) {
      const apiMessage = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(apiMessage || (cause instanceof Error ? cause.message : "Unable to schedule your reminder."));
    } finally {
      setPending(false);
    }
  };

  if (scheduled) {
    return (
      <div className="mt-5 rounded-xl border border-[#e7ddd4] bg-[#fbf8f4] p-4" role="status">
        <div className="flex items-start gap-3">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#5b2433]" />
          <div>
            <p className="text-sm font-semibold text-[#4b202c]">Your cart reminder is scheduled</p>
            <p className="mt-1 text-xs leading-5 text-neutral-600">{message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={schedule} className="mt-5 rounded-xl border border-[#e7ddd4] bg-[#fbf8f4] p-4">
      <h3 className="text-sm font-semibold text-[#4b202c]">Want to come back to these sarees later?</h3>
      <p className="mt-1 text-xs leading-5 text-neutral-600">
        Request one email reminder with a secure link to restore your cart. We won't send repeated cart emails.
      </p>
      {!initialEmail ? (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80}
            autoComplete="name" placeholder="Name (optional)"
            className="min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#80505c]" />
          <input value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254}
            type="email" required autoComplete="email" placeholder="Email address"
            className="min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#80505c]" />
        </div>
      ) : (
        <p className="mt-2 text-xs text-neutral-600">Reminder email: <strong>{initialEmail}</strong></p>
      )}
      <label className="mt-3 flex items-start gap-2 text-xs leading-5 text-neutral-600">
        <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 accent-[#5b2433]" />
        I agree to receive one cart reminder at this email address. This does not reserve stock or change product prices.
      </label>
      {error ? <p role="alert" className="mt-2 text-xs text-red-700">{error}</p> : null}
      <button type="submit" disabled={pending || !consent || !email.trim()}
        className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#5b2433] px-4 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {pending ? "Scheduling…" : "Email me one cart reminder"}
      </button>
    </form>
  );
}
