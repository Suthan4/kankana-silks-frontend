"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, ShoppingBag } from "lucide-react";
import { confirmCartRecoveryRestore, getCartRecovery, type CartRecoverySnapshotItem } from "@/lib/api/lead-capture.api";
import { productApi } from "@/lib/api/product.api";
import { cartApi } from "@/lib/api/cart.api";
import { useAuthModal } from "@/store/useAuthModalStore";
import { useCartStore, type CartItemAPIShape } from "@/store/useCartStore";
import { cartKeys } from "@/lib/query/cartQuery";
import { useQueryClient } from "@tanstack/react-query";

export default function CartRecoveryClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = searchParams.get("token") || "";
  const { user, isAuthInitialized } = useAuthModal();
  const addItem = useCartStore((state) => state.addItem);
  const [items, setItems] = useState<CartRecoverySnapshotItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState("");
  const [restoredCount, setRestoredCount] = useState(0);

  useEffect(() => {
    let active = true;
    if (!token) {
      setError("This recovery link is incomplete.");
      setLoading(false);
      return;
    }
    getCartRecovery(token)
      .then((result) => {
        if (active) setItems(result.data.cartItems || []);
      })
      .catch((cause) => {
        const message = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
        if (active) setError(message || "This cart recovery link is no longer available.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  const totalQuantity = useMemo(
    () => items.reduce((total, item) => total + Number(item.quantity || 0), 0),
    [items],
  );

  const restore = async () => {
    if (!isAuthInitialized || !token || restoring) return;
    setRestoring(true);
    setError("");
    let restored = 0;

    for (const saved of items) {
      try {
        const response = await productApi.getProductById(saved.productId);
        const product = response.data?.data;
        if (!product?.isActive) continue;

        const variant = saved.variantId
          ? product.variants?.find((candidate) => candidate.id === saved.variantId)
          : undefined;
        if (saved.variantId && !variant) continue;

        if (user?.id) {
          await cartApi.addToCart({
            productId: product.id,
            variantId: variant?.id,
            quantity: saved.quantity,
          });
        } else {
          const guestItem: CartItemAPIShape = {
            id: crypto.randomUUID(),
            productId: product.id,
            variantId: variant?.id ?? null,
            quantity: saved.quantity,
            product: {
              id: product.id,
              name: product.name,
              slug: product.slug,
              sellingPrice: product.sellingPrice,
              basePrice: product.basePrice,
              categoryId: product.categoryId,
              isActive: product.isActive,
              hasVariants: product.hasVariants,
              allowOutOfStockOrders: product.allowOutOfStockOrders,
              media: (product.media || [])
                .filter((media) => media.type === "IMAGE")
                .map((media) => ({
                  url: media.url,
                  altText: media.altText || product.name,
                  isActive: true,
                })),
              stock: (product.stock || []).map((stock) => ({
                quantity: stock.quantity,
              })),
            },
            variant: variant
              ? {
                  id: variant.id,
                  sellingPrice: Number(variant.sellingPrice ?? variant.price),
                  basePrice: Number(variant.basePrice ?? product.basePrice),
                  color: variant.color ?? undefined,
                  size: variant.size ?? undefined,
                  fabric: variant.fabric ?? undefined,
                  attributes: variant.attributes,
                  stock: (variant.stock || []).map((stock) => ({
                    id: stock.id,
                    productId: stock.productId,
                    variantId: stock.variantId ?? null,
                    warehouseId: stock.warehouseId,
                    quantity: stock.quantity,
                    lowStockThreshold: stock.lowStockThreshold,
                    updatedAt: stock.updatedAt,
                  })),
                }
              : null,
          };
          addItem(guestItem);
        }
        restored += 1;
      } catch (cause) {
        console.warn("Skipped a saved cart line during restore", {
          productId: saved.productId,
          error: cause,
        });
      }
    }

    if (restored === 0) {
      setError("None of the saved items could be restored. They may be unavailable now.");
      setRestoring(false);
      return;
    }

    try {
      await confirmCartRecoveryRestore(token);
      setRestoredCount(restored);
      if (user?.id) {
        await queryClient.invalidateQueries({ queryKey: cartKeys.user(user.id) });
      }
      router.replace("/cart");
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(message || "The cart items were added, but we couldn't complete the recovery link.");
    } finally {
      setRestoring(false);
    }
  };

  if (loading || !isAuthInitialized) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Loader2 className="mx-auto h-7 w-7 animate-spin" />
        <p className="mt-3 text-sm text-neutral-600">Loading your saved cart…</p>
      </main>
    );
  }

  if (error && items.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-neutral-400" />
        <h1 className="mt-4 font-serif text-2xl text-[#4b202c]">Saved cart unavailable</h1>
        <p role="alert" className="mt-2 text-sm text-neutral-600">{error}</p>
        <Link href="/shop" className="mt-6 inline-flex rounded-full bg-[#5b2433] px-6 py-3 text-sm font-semibold text-white">Browse sarees</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a5965]">Kankana Silks · Saved cart</p>
      <h1 className="mt-2 font-serif text-3xl text-[#4b202c]">Your selected sarees</h1>
      <p className="mt-2 text-sm leading-6 text-neutral-600">
        {totalQuantity} item(s) saved. We'll check current product and stock information before adding anything back.
        A reminder does not reserve inventory or preserve the old price.
      </p>
      <div className="mt-6 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
        {items.map((item) => (
          <div key={item.productId + ":" + (item.variantId || "")} className="flex items-center gap-4 p-4">
            <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-md bg-[#f5f0e9]">
              <ShoppingBag className="h-6 w-6 text-[#9a7c73]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-neutral-900">{item.name}</p>
              {item.variantName ? <p className="mt-1 text-xs text-neutral-500">{item.variantName}</p> : null}
              <p className="mt-1 text-xs text-neutral-500">Quantity: {item.quantity}</p>
            </div>
          </div>
        ))}
      </div>
      {error ? <p role="alert" className="mt-4 text-sm text-red-700">{error}</p> : null}
      {restoredCount > 0 ? (
        <p role="status" className="mt-4 flex items-center gap-2 text-sm text-green-700">
          <CheckCircle2 size={18} /> {restoredCount} item(s) restored.
        </p>
      ) : null}
      <button type="button" onClick={restore} disabled={restoring || restoredCount > 0}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#5b2433] px-6 py-3.5 text-sm font-semibold text-white disabled:opacity-50">
        {restoring ? <Loader2 size={17} className="animate-spin" /> : null}
        {restoring ? "Restoring…" : "Restore my cart"}
      </button>
    </main>
  );
}
