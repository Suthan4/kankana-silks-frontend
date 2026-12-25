"use client";

import { useState } from "react";
import type { HomeSection, Product } from "@/lib/api/home-section.api";
import SmartImage from "../common/smartImage";
import Link from "next/link";
import { ShoppingCart, Zap } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import WishlistButton from "@/components/ui/WishlistButton";
import HomeSectionHeading from "../common/homeSectionHeading";
import { useCartStore } from "@/store/useCartStore";
import { useCartDrawer } from "@/store/useCartDrawer";
import { useAuthModal } from "@/store/useAuthModalStore";
import { cartApi } from "@/lib/api/cart.api";
import {
  getCartItemStockMessage,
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
  const { addItem: addToLocalCart } = useCartStore();
  const { open: openCartDrawer } = useCartDrawer();
  const { user } = useAuthModal();
  const [addingProductId, setAddingProductId] = useState<string | null>(null);

  if (!section.products?.length) return null;

  const products =
    section.limit > 0
      ? section.products.slice(0, section.limit)
      : section.products;

  // Keep Tailwind class names statically detectable. The final row always
  // expands to the available width (e.g. four products use four columns).
  const gridColumns = [
    products.length === 1 ? "grid-cols-1" : "grid-cols-2",
    products.length >= 3 ? "md:grid-cols-3" : products.length === 2 ? "md:grid-cols-2" : "md:grid-cols-1",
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

  const addProduct = async (product: Product, buyNow = false) => {
    const stock = getProductStockOverview(product);
    if (stock.isOutOfStock) {
      toast.error(
        getCartItemStockMessage(stock.item)?.message ??
          "This product is currently unavailable.",
      );
      return;
    }

    // Products with variants must use the existing variant-selection flow.
    if (product.hasVariants) {
      viewProduct(product);
      return;
    }

    setAddingProductId(product.id);
    try {
      addToLocalCart({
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
          sellingPrice: Number(product.sellingPrice),
          basePrice: Number(product.basePrice),
          media: product.media || [],
          allowOutOfStockOrders: product.allowOutOfStockOrders ?? false,
          stock:
            product.stock?.map((item: any) => ({
              ...item,
              lowStockThreshold: item.lowStockThreshold ?? 0,
            })) || [],
        },
        variant: null,
      });

      if (user) {
        await cartApi.addToCart({ productId: product.id, quantity: 1 });
        await queryClient.invalidateQueries({ queryKey: ["cartApi"] });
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
      setAddingProductId(null);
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
            const isAdding = addingProductId === product.id;
            const isOutOfStock = stockOverview.isOutOfStock;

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
                    <button
                      type="button"
                      disabled={isAdding || isOutOfStock}
                      onClick={() => addProduct(product)}
                      className="inline-flex min-h-9 items-center justify-center gap-1 border border-[#762638] px-1.5 text-[10px] font-semibold text-[#762638] transition-colors hover:bg-[#762638] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10 sm:gap-1.5 sm:px-2 sm:text-xs"
                      aria-label={`Add ${product.name} to cart`}
                    >
                      <ShoppingCart size={13} />
                      <span>{isAdding ? "Adding…" : "Add to Cart"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isAdding || isOutOfStock}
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
