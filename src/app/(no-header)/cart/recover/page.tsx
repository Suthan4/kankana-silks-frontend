import type { Metadata } from "next";
import { Suspense } from "react";
import CartRecoveryClient from "./CartRecoveryClient";

export const metadata: Metadata = {
  title: "Restore Your Saved Cart | Kankana Silks",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function CartRecoveryPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-neutral-600">Loading saved cart…</main>}>
      <CartRecoveryClient />
    </Suspense>
  );
}
