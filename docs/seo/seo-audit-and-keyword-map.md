# Kankana Silks — SEO audit and keyword map

Audit baseline: Google Search Console screenshots supplied on 15 December 2026. This is a code/configuration audit of the `dev` branch plus the visible GSC evidence; it is not a complete GSC export or live crawl.

## 1. Search Console baseline

- Search performance, last 3 months: 68 clicks, 4.32k impressions, 1.6% average CTR, average position 12.7.
- Sitemap: `/sitemap.xml` reports Success; 222 discovered pages; last read shown as 9 December 2026.
- Product snippets: 11 valid, 0 invalid; appearance enhancements report missing `aggregateRating` and `review`.
- Merchant listings: 11 valid, 0 invalid; appearance enhancements report missing `hasMerchantReturnPolicy` and `shippingDetails` within `offers`.
- Insights shows clicks for the home page, Coimbatore, Tiruchirappalli, shop, and Chandigarh URLs. The screenshots do not expose the exact 10 Soft 404 URLs, query table, or affected noindex URLs.

## 2. Code findings on dev

- `src/app/layout.tsx` already sets the canonical base URL to `https://www.kankanasilks.com`, uses India-wide delivery messaging, and identifies Mysore and Bengaluru in the home-page title.
- The same layout contains Organization, ClothingStore, and WebSite JSON-LD. The store's return-policy link and nationwide service area are present.
- `src/app/sitemap.ts` includes home, shop, core city pages, 24 configured `/sarees-in/{city}` pages, active categories, and active products.
- `src/config/seo/cities.ts` contains 24 city entries. Many use near-identical generic copy (browse collections; check delivery at checkout), so these should not be treated as fully differentiated local landing pages.
- `src/app/robots.ts` blocks API and coming-soon paths and otherwise leaves crawling open. Route-level noindex settings must be checked separately; robots.txt should not block a URL whose noindex directive Google needs to fetch.

## 3. Keyword-to-page map

These are intent-based target clusters, not search-volume claims. Validate and refine them against the Search Console Queries export before adding exact-match copy.

| Page / URL | Primary intent cluster | Supporting variants |
|---|---|---|
| Home `/` | silk sarees online India | premium silk sarees online; Indian silk sarees; Kankana Silks |
| Mysore `/mysore-sarees` | silk sarees in Mysore | Mysuru silk sarees; Mysore saree shop; silk saree shop Mysore |
| Bengaluru `/bengaluru-sarees` | silk sarees in Bengaluru | silk sarees in Bangalore; online saree shopping Bengaluru; wedding sarees Bengaluru |
| Chennai `/chennai-sarees` (third-priority market) | silk sarees online Chennai | traditional sarees Chennai; wedding sarees Chennai |
| Hyderabad `/hyderabad-sarees` (secondary coverage) | silk sarees online Hyderabad | traditional silk sarees Hyderabad |
| Category pages | category-specific shopping intent | Kanchipuram silk sarees; Banarasi sarees; Paithani sarees; handloom sarees; bridal sarees |
| Product detail pages | exact product / design purchase intent | product name; saree type; colour; weave; occasion where accurate |
| Nationwide shop `/shop` | shop sarees online India | sarees online; silk saree collection; delivery across India |

Do not create multiple city pages that target the same phrase with only the city name swapped. Keep Mysore and Bengaluru as the two primary local markets; use Chennai as the optional third market. National coverage should primarily be served by the home, shop, category, and product pages—not dozens of thin doorway pages.

## 4. Priority implementation plan

1. **Soft 404 and noindex:** obtain the exact affected URL lists from GSC Pages > Not found (404) / Soft 404 and URL Inspection. Determine whether each URL is a genuine missing product, a retired slug with a replacement, a malformed route, or a valid page incorrectly returning 404/empty content. Only then choose 301, 404/410, or a page fix. Check rendered robots meta and X-Robots-Tag for valid pages.
2. **Metadata:** audit unique title, description, canonical, H1, indexability, and useful body content across product, category, and city templates. Avoid generating titles from unverified product attributes.
3. **Local landing pages:** make Mysore and Bengaluru genuinely useful with accurate store/service information, relevant category links, real FAQs, and unique content. Chennai is third priority only if the business wants to invest in a distinct page.
4. **Internal links and breadcrumbs:** ensure home/shop/category/product relationships are crawlable HTML links and breadcrumb labels match visible navigation.
5. **Merchant structured data:** add shipping and return-policy properties to each eligible Offer only after confirming the live shipping charges, delivery estimates, destination coverage, and return terms. Never invent review or aggregate-rating data; those are optional enhancements unless genuine data exists.
6. **Technical validation:** check canonical host consistency, sitemap URLs/statuses, robots, redirects, indexability, and rendered HTML using URL Inspection and a crawler.
7. **Measurement:** compare Search Console clicks, impressions, CTR, position, indexed pages, and GA4 ecommerce conversions by landing page and query cluster.

## 5. Inputs still required to complete the audit safely

- GSC export of all Soft 404 URLs and affected Page indexing examples.
- GSC export of Queries and Pages for the last 3 months (CSV).
- The actual shipping policy/rules and return/refund policy used at checkout.
- Confirmation whether Chennai should be the third priority market, or whether Hyderabad should take that position.

## 6. Acceptance checks

- Every indexable canonical URL returns 200 and has self-consistent canonical and index directives.
- Genuine missing URLs return 404/410; moved content redirects once to a close replacement.
- Sitemap contains only canonical, indexable, successful URLs.
- Product and breadcrumb structured data pass Rich Results / Schema validation without fabricated properties.
- Merchant shipping and return information matches the customer-facing policy and checkout behavior.
- Mysore and Bengaluru pages have distinct, useful content; national category/product discovery remains accessible through internal links.
