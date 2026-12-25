"use client";

import { useMemo, useState } from "react";
import type { HomeSection, Product } from "@/lib/api/home-section.api";
import type { CartLineLike } from "@/lib/utils/cartItems";
import { mergeCartLines } from "@/lib/utils/cartItems";
import SmartImage from "../common/smartImage";
import Link from "next/link";
import { Minus, Plus, ShoppingCart, Zap } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import WishlistButton from "@/components/ui/WishlistButton";
import HomeSectionHeading from "../common/homeSectionHeading";
import { useCartStore } from "@/store/useCartStore";
import { useCartDrawer } from "@/store/useCartDrawer";
import { useAuthModal } from "@/store/useAuthModalStore";
import { cartApi } from "@/lib/api/cart.api";
import { cartKeys, cartQueryPolicy } from "@/lib/query/cartQuery";
import {
  canIncreaseCartItemQuantity,
  getCartItemStockMessage,
  getCartItemStockState,
  getProductStockLabel,
  getProductStockOverview,
} from "@/lib/utils/cartStock";
import { formatMaskedPrice } from "@/lib/utils/priceMasked";

function ProductGrid({
  section,
  eagerCount = 0,
}: {
  section: HomeSection;
  eagerCount?: number;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const localItems = useCartStore((state) => state.items);
  const addToLocalCart = useCartStore((state) => state.addItem);
  const updateLocalQuantity = useCartStore((state) => state.updateQuantity);
  const removeLocalItem = useCartStore((state) => state.removeItem);
  const { open: openCartDrawer } = useCartDrawer();
  const { user } = useAuthModal();
  const [busyProductId, setBusyProductId] = useState<string | null>(null);

  const { data: serverCart, isLoading: isServerCartLoading } = useQuery({
    queryKey: cartKeys.user(user?.id),
    queryFn: async () => {
      const response = await cartApi.getCart();
      return response?.data?.data ?? response?.data ?? response;
    },
    enabled: !!user,
    ...cartQueryPolicy,
  });

  const cartItems = useMemo(
    () => mergeCartLines(user ? (serverCart?.items ?? []) : localItems),
    [user, serverCart?.items, localItems],
  );

  if (!section.products?.length) return null;

  const products =
    section.limit > 0
      ? section.products.slice(0, section.limit)
      : section.products;

  // The final row fills the available width. Four products use four columns,
  // rather than leaving an unused fifth-column gap.
  const gridColumns = [
    products.length === 1 ? "grid-cols-1" : "grid-cols-2",
    products.length === 5
      ? "md:grid-cols-3"
      : products.length === 4
        ? "md:grid-cols-2"
        : products.length === 3
          ? "md:grid-cols-3"
          : products.length === 2
            ? "md:grid-cols-2"
            : "md:grid-cols-1",
    products.length >= 5
      ? "xl:grid-cols-5"
      : products.length === 4
        ? "xl:grid-cols-4"
        : products.length === 3
          ? "xl:grid-cols-3"
          : products.length === 2
            ? "xl:grid-cols-2"
            : "xl:grid-cols-1",
  ].join(" ");

  const viewProduct = (product: Product) => {
    router.push(`/${product.category.slug}/${product.slug}`);
  };

  const getSimpleProductCartItem = (productId: string): CartLineLike | null =>
    cartItems.find(
      (item) =>
        String(item.productId ?? item.product?.id ?? "") === productId &&
        String(item.variantId ?? item.variant?.id ?? "") === "",
    ) ?? null;

  const createLocalCartItem = (product: Product) => ({
    id: crypto.randomUUID(),
    cartId: "local",
    productId: product.id,
    variantId: null,
    quantity: 1,
    product: {
      id: product.id,
      name: product.name,
      slug: product.slug,
      categoryId: product.category.id,
      isActive: product.isActive,
      hasVariants: product.hasVariants ?? false,
      sellingPrice: Number(product.sellingPrice),
      basePrice: Number(product.basePrice),
      media: (product.media || []).map((media) => ({
        url: media.url,
        altText: product.name,
      })),
      allowOutOfStockOrders: product.allowOutOfStockOrders ?? false,
      stock:
        product.stock?.map((item) => ({
          ...item,
          lowStockThreshold: item.lowStockThreshold ?? 0,
        })) || [],
    },
    variant: null,
  });

  const addProduct = async (product: Product, buyNow = false) => {
    const stock = getProductStockOverview(product);
    if (stock.isOutOfStock) {
      toast.error(
        getCartItemStockMessage(stock.item)?.message ??
          "This product is currently unavailable.",
      );
      return;
    }

    // A variable product must go through the existing variant-selection page.
    if (product.hasVariants) {
      viewProduct(product);
      return;
    }

    if (user && isServerCartLoading) return;

    setBusyProductId(product.id);
    try {
      if (user) {
        await cartApi.addToCart({ productId: product.id, quantity: 1 });
        await queryClient.invalidateQueries({ queryKey: cartKeys.all });
      } else {
        addToLocalCart(createLocalCartItem(product));
      }

      if (buyNow) {
        router.push("/checkout");
        return;
      }

      toast.success("Added to cart");
      openCartDrawer();
    } catch {
      toast.error("Failed to add product. Please try again.");
    } finally {
      setBusyProductId(null);
    }
  };

  const changeQuantity = async (
    product: Product,
    cartItem: CartLineLike,
    nextQuantity: number,
  ) => {
    if (busyProductId === product.id) return;

    const currentQuantity = Number(cartItem.quantity ?? 0);
    if (nextQuantity > currentQuantity) {
      const stock = getCartItemStockState(cartItem);
      if (!canIncreaseCartItemQuantity(cartItem, nextQuantity)) {
        toast.error(
          !stock.hasStockData
            ? "Stock availability could not be verified. Please refresh your cart."
            : stock.isOutOfStock
              ? "This product is out of stock."
              : stock.isLimited
                ? "Only one item can be ordered at this time."
                : `Only ${stock.maxAllowed} item(s) are available.`,
        );
        return;
      }
    }

    setBusyProductId(product.id);
    try {
      if (user) {
        if (nextQuantity <= 0) {
          await cartApi.removeFromCart(String(cartItem.id));
        } else {
          await cartApi.updateCartItem(String(cartItem.id), {
            quantity: nextQuantity,
          });
        }
        await queryClient.invalidateQueries({ queryKey: cartKeys.all });
      } else if (nextQuantity <= 0) {
        removeLocalItem(String(cartItem.id));
      } else {
        updateLocalQuantity(String(cartItem.id), nextQuantity);
      }
    } catch {
      toast.error("Failed to update cart quantity. Please try again.");
    } finally {
      setBusyProductId(null);
    }
  };

  return (
    <section className="relative bg-white py-7 sm:py-9 lg:py-11">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-10">
        {(section.showTitle || section.showSubtitle) && (
          <div className="mb-4 sm:mb-5">
            <HomeSectionHeading
              title={section.title}
              subtitle={section.subtitle}
              showTitle={section.showTitle}
              showSubtitle={section.showSubtitle}
              textColor="#211817"
              className="mb-0 max-w-none px-0"
            />
          </div>
        )}

        <div className={`grid ${gridColumns} gap-x-3 gap-y-6 sm:gap-x-4 lg:gap-x-5 lg:gap-y-8`}>
          {products.map((product, productIndex) => {
            const image = product.media?.[0]?.url;
            const stockOverview = getProductStockOverview(product);
            const stockLabel = getProductStockLabel(stockOverview);
            const basePrice = Number(product.basePrice);
            const sellingPrice = Number(product.sellingPrice);
            const discount =
              basePrice > sellingPrice
                ? Math.round(((basePrice - sellingPrice) / basePrice) * 100)
                : 0;
            const cartItem = product.hasVariants
              ? null
              : getSimpleProductCartItem(product.id);
            const quantity = Math.max(0, Number(cartItem?.quantity ?? 0));
            const stockState = cartItem
              ? getCartItemStockState(cartItem)
              : null;
            const isBusy = busyProductId === product.id;
            const isOutOfStock = stockOverview.isOutOfStock;
            const canIncrease = cartItem
              ? canIncreaseCartItemQuantity(cartItem, quantity + 1)
              : false;

            return (
              <article key={product.id} className="group flex min-w-0 flex-col bg-white">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f5f2ee]">
                  <Link
                    href={`/${product.category.slug}/${product.slug}`}
                    aria-label={`View ${product.name}`}
                    className="absolute inset-0"
                  >
                    {image ? (
                      <SmartImage
                        src={image}
                        alt={product.name}
                        fill
                        quality={65}
                        priority={productIndex < eagerCount}
                        loading={productIndex < eagerCount ? "eager" : "lazy"}
                        sizes="(min-width: 1280px) 19vw, (min-width: 768px) 30vw, 48vw"
                        draggable={false}
                        className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#f5f2ee]">
                        <span className="text-5xl font-light text-[#9b8d83]">
                          {product.name[0]}
                        </span>
                      </div>
                    )}
                  </Link>

                  {!stockOverview.isZeroStock && discount > 0 && (
                    <span className="pointer-events-none absolute left-0 top-0 z-10 bg-[#762638] px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-white sm:text-xs">
                      {discount}% OFF
                    </span>
                  )}

                  <WishlistButton
                    productId={product.id}
                    size="sm"
                    className="absolute right-2 top-2 z-10 h-8 w-8 border-0 bg-white/95 text-[#762638] shadow-sm transition-transform hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col pt-2 sm:pt-2.5">
                  <Link href={`/${product.category.slug}/${product.slug}`}>
                    <h3 className="line-clamp-2 min-h-[2.4em] text-[12px] font-medium leading-[1.25] tracking-tight text-[#211817] transition-colors group-hover:text-[#762638] sm:text-sm">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="mt-1 flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="text-[13px] font-semibold tracking-tight text-[#762638] sm:text-base">
                      {stockOverview.isZeroStock
                        ? formatMaskedPrice(sellingPrice)
                        : `₹${sellingPrice.toLocaleString("en-IN")}`}
                    </span>
                    {!stockOverview.isZeroStock && discount > 0 && (
                      <span className="text-[10px] text-stone-500 line-through sm:text-xs">
                        ₹{basePrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  {stockLabel && (
                    <p className="mt-1 min-h-4 text-[10px] font-medium leading-4 text-[#8a5b43] sm:text-[11px]" aria-live="polite">
                      {stockLabel}
                    </p>
                  )}

                  <div className="mt-2 grid grid-cols-2 gap-1.5 sm:mt-3 sm:gap-2">
                    {cartItem && !product.hasVariants ? (
                      <div
                        className="col-span-1 inline-flex min-h-9 items-center justify-between border border-[#762638] text-[#762638] sm:min-h-10"
                        aria-label={`${product.name} quantity in cart: ${quantity}`}
                      >
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => changeQuantity(product, cartItem, quantity - 1)}
                          aria-label={`Decrease ${product.name} quantity`}
                          className="flex h-full min-w-7 items-center justify-center px-1 transition-colors hover:bg-[#762638]/10 disabled:opacity-50 sm:min-w-9"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="min-w-4 text-center text-xs font-semibold tabular-nums sm:text-sm">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy || !canIncrease}
                          onClick={() => changeQuantity(product, cartItem, quantity + 1)}
                          aria-label={`Increase ${product.name} quantity`}
                          title={
                            !canIncrease && stockState
                              ? stockState.isLimited
                                ? "Only one item can be ordered"
                                : `Maximum available quantity: ${stockState.maxAllowed}`
                              : "Increase quantity"
                          }
                          className="flex h-full min-w-7 items-center justify-center px-1 transition-colors hover:bg-[#762638]/10 disabled:cursor-not-allowed disabled:opacity-40 sm:min-w-9"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy || isOutOfStock || (user && isServerCartLoading)}
                        onClick={() =>
                          product.hasVariants
                            ? viewProduct(product)
                            : addProduct(product)
                        }
                        className="inline-flex min-h-9 items-center justify-center gap-1 border border-[#762638] px-1.5 text-[10px] font-semibold text-[#762638] transition-colors hover:bg-[#762638] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10 sm:gap-1.5 sm:px-2 sm:text-xs"
                        aria-label={
                          product.hasVariants
                            ? `Choose options for ${product.name}`
                            : `Add ${product.name} to cart`
                        }
                      >
                        <ShoppingCart size={13} />
                        <span>
                          {isBusy
                            ? "Adding…"
                            : product.hasVariants
                              ? "Choose options"
                              : "Add to Cart"}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy || isOutOfStock}
                      onClick={() => addProduct(product, true)}
                      className="inline-flex min-h-9 items-center justify-center gap-1 bg-[#762638] px-1.5 text-[10px] font-semibold text-white transition-colors hover:bg-[#5d1d2c] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10 sm:gap-1.5 sm:px-2 sm:text-xs"
                      aria-label={`Buy ${product.name} now`}
                    >
                      <Zap size={13} />
                      <span>Buy Now</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ProductGrid;
