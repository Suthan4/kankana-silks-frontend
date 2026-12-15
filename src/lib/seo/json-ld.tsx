import type { Product } from "@/lib/api/product.api";

export const SITE_URL = "https://www.kankanasilks.com";

/** Safe inline JSON-LD (escapes "<" so data can never close the script tag). */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[];
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

function totalStock(product: Product): number | null {
  if (product.hasVariants) {
    const variants = product.variants ?? [];
    if (variants.length === 0 || variants.some((variant) => !Array.isArray(variant.stock))) {
      return null;
    }
    return variants
      .flatMap((variant) => variant.stock ?? [])
      .reduce((sum, stock) => sum + (Number(stock.quantity) || 0), 0);
  }

  if (!Array.isArray(product.stock)) return null;
  return product.stock.reduce(
    (sum, stock) => sum + (Number(stock.quantity) || 0),
    0,
  );
}

/**
 * Product and offer markup uses the canonical product URL. The current product
 * page selects variants client-side without a crawlable, preselected variant
 * URL, so we deliberately do not emit ProductGroup/hasVariant markup yet.
 * Ratings are omitted because the API does not expose a verified average.
 */
export function productJsonLd(product: Product, canonicalPath: string) {
  const images = (product.media ?? [])
    .filter((media) => media.type === "IMAGE" && media.url)
    .map((media) => media.url);

  const prices = product.hasVariants
    ? (product.variants ?? [])
        .map((variant) => Number(variant.sellingPrice ?? variant.price))
        .filter((price) => Number.isFinite(price) && price > 0)
    : [Number(product.sellingPrice)].filter(
        (price) => Number.isFinite(price) && price > 0,
      );

  const stock = totalStock(product);
  const availability =
    stock === null
      ? undefined
      : stock > 0
        ? "https://schema.org/InStock"
        : product.allowOutOfStockOrders
          ? "https://schema.org/BackOrder"
          : "https://schema.org/OutOfStock";

  const url = \`\${SITE_URL}\${canonicalPath}\`;
  const description = product.description?.replace(/\s+/g, " ").trim();

  const offerBase = {
    url,
    priceCurrency: "INR",
    ...(availability ? { availability } : {}),
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@type": "Organization", name: "Kankana Silks" },
  };

  const offers =
    prices.length === 0
      ? undefined
      : product.hasVariants && prices.length > 1
        ? {
            "@type": "AggregateOffer",
            ...offerBase,
            lowPrice: Math.min(...prices).toFixed(2),
            highPrice: Math.max(...prices).toFixed(2),
            offerCount: prices.length,
          }
        : {
            "@type": "Offer",
            ...offerBase,
            price: prices[0].toFixed(2),
          };

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    ...(description ? { description } : {}),
    ...(images.length ? { image: images } : {}),
    sku: product.sku,
    url,
    brand: { "@type": "Brand", name: "Kankana Silks" },
    ...(product.category?.name ? { category: product.category.name } : {}),
    ...(offers ? { offers } : {}),
  };
}
