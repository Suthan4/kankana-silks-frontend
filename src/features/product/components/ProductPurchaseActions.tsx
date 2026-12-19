"use client";
import { motion } from "framer-motion";
import { Loader2, ShoppingCart, Zap } from "lucide-react";
import { formatMaskedPrice } from "@/lib/utils/priceMasked";
import WishlistButton from "@/components/ui/WishlistButton";
import { ProductRequestStatusButton } from "@/features/product/components/ProductRequestStatusButton";
import type { ProductLeadMode } from "@/lib/api/lead-capture.api";

interface ProductPurchaseActionsProps {
  productId: string;
  variantId?: string | null;
  isOutOfStock: boolean;
  isAddingToCart: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onRequestProduct: () => void;
  onLeadRequest: (mode: ProductLeadMode) => void;
  displayPrice: number;
  basePrice: number;
  discount: number;
}

export function ProductDesktopPurchaseActions({
  productId,
  variantId,
  isOutOfStock,
  isAddingToCart,
  onAddToCart,
  onBuyNow,
  onRequestProduct,
  onLeadRequest,
}: ProductPurchaseActionsProps) {
  return (
    <div className="hidden md:block flex-none pt-3 space-y-2.5 border-t border-gray-200 mt-2">
      {/* Action Buttons */}
      <div className="flex flex-col gap-2.5">
        <ProductRequestStatusButton
          productId={productId}
          variantId={variantId}
          onRequest={onRequestProduct}
          showWhenNoRequest={isOutOfStock}
          className="brand-button w-full rounded-xl py-3 text-sm"
        />
        <button
          type="button"
          onClick={() => onLeadRequest(isOutOfStock ? "availability" : "assistance")}
          className="w-full rounded-xl border border-[#d8c8bf] bg-white px-4 py-2.5 text-sm font-semibold text-[#5b2433] transition hover:bg-[#fbf7f3]"
        >
          {isOutOfStock ? "Email me when available" : "Ask about this saree"}
        </button>
        {!isOutOfStock ? (
          <>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onAddToCart()}
              disabled={isOutOfStock || isAddingToCart}
              className="brand-button flex-1 rounded-xl py-3 text-sm disabled:cursor-not-allowed"
            >
              {isAddingToCart ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </>
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onBuyNow}
              disabled={isOutOfStock}
              className="brand-outline-button flex-1 rounded-xl py-3 text-sm disabled:cursor-not-allowed"
            >
              <Zap className="w-4 h-4" /> Buy Now
            </motion.button>
          </>
        ) : null}
        <WishlistButton
          productId={productId}
          variant="icon"
          size="md"
          className="bg-white hover:bg-gray-100 shadow border border-gray-200 rounded-xl px-3"
        />
      </div>

      {/* Trust badges */}
      {/* <div className="grid grid-cols-3 gap-2">
                  {[{ icon: Shield, label: "Secure Payment" }].map(
                    ({ icon: Icon, label }) => (
                      <div
                        key={label}
                        className="flex items-center justify-center gap-1.5 py-1.5 bg-gray-50 rounded-lg"
                      >
                        <Icon className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />
                        <p className="text-[10px] text-gray-600 font-medium">
                          {label}
                        </p>
                      </div>
                    ),
                  )}
                </div> */}
    </div>
  );
}

export function ProductMobilePurchaseActions({
  isOutOfStock,
  isAddingToCart,
  onAddToCart,
  onBuyNow,
}: ProductPurchaseActionsProps) {
  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-50 border-t border-stone-200 bg-white/95 shadow-[0_-6px_24px_rgba(40,25,20,0.10)] backdrop-blur-md">
      <div
        className="grid grid-cols-2 gap-2 px-3 pt-3"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
      >
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onAddToCart}
          disabled={isOutOfStock || isAddingToCart}
          aria-label={isAddingToCart ? "Adding to cart" : "Add to cart"}
          className="brand-outline-button flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 text-sm font-futura-bold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isAddingToCart ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Adding...
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </>
          )}
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onBuyNow}
          disabled={isOutOfStock}
          className="brand-button flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 text-sm font-futura-bold disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Zap className="h-4 w-4" />
          Buy Now
        </motion.button>
      </div>
    </div>
  );
}
