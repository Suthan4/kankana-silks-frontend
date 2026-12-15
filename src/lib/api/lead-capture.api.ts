import clientApiService from "@/lib/api/api.client.service";
import type { Product, ProductVariant } from "@/lib/api/product.api";

export type ProductLeadMode = "assistance" | "availability";

export async function submitProductLead(input: {
  product: Product;
  variant?: ProductVariant | null;
  mode: ProductLeadMode;
  name?: string;
  phone?: string;
  email: string;
  message?: string;
  consent: boolean;
}) {
  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  if (input.mode === "availability") {
    const response = await clientApiService.api.post("/product-availability", {
      productId: input.product.id,
      variantId: input.variant?.id,
      email: input.email,
      phone: input.phone || "",
      consent: input.consent,
    });
    return response.data;
  }

  const response = await clientApiService.api.post("/leads", {
    leadType: "PRODUCT",
    productId: input.product.id,
    variantId: input.variant?.id,
    productName: input.product.name,
    name: input.name || "",
    phone: input.phone || "",
    email: input.email || "",
    interest: "Product-specific saree assistance",
    message: input.message || "",
    source: "product_detail",
    pageUrl,
    consent: input.consent,
  });
  return response.data;
}


export type CartRecoveryItemInput = {
  productId: string;
  variantId?: string | null;
  quantity: number;
};

export type CartRecoverySnapshotItem = {
  productId: string;
  variantId?: string | null;
  quantity: number;
  name: string;
  slug: string;
  variantName?: string;
  price: number;
  image?: string | null;
};

export async function scheduleCartRecovery(input: {
  email: string;
  name?: string;
  consent: true;
  cartItems: CartRecoveryItemInput[];
}) {
  const response = await clientApiService.api.post("/cart-recovery", input);
  return response.data as { success: boolean; message: string };
}

export async function getCartRecovery(token: string) {
  const response = await clientApiService.api.get(
    "/cart-recovery/" + encodeURIComponent(token),
  );
  return response.data as {
    success: boolean;
    data: { cartItems: CartRecoverySnapshotItem[] };
  };
}

export async function confirmCartRecoveryRestore(token: string) {
  const response = await clientApiService.api.post(
    "/cart-recovery/" + encodeURIComponent(token) + "/restore",
    {},
  );
  return response.data as { success: boolean; message: string };
}

export type FirstOrderOffer = {
  id: string;
  code: string;
  description?: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderValue: number;
  maxDiscountAmount?: number | null;
  validUntil: string;
};

export async function getFirstOrderOffer() {
  const response = await clientApiService.api.get("/marketing/first-order-offer");
  return response.data as { success: boolean; data: FirstOrderOffer | null };
}

export async function claimFirstOrderOffer(input: {
  email: string;
  couponId: string;
  consent: true;
}) {
  const response = await clientApiService.api.post(
    "/marketing/first-order-offer/claim",
    input,
  );
  return response.data as { success: boolean; message: string };
}
