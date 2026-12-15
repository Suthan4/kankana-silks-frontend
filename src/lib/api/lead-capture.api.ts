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
