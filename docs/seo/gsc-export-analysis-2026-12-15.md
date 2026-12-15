# Google Search Console export analysis — 15 December 2026

**Property:** `https://www.kankanasilks.com/`  
**Repository:** `Suthan4/kankana-silks-frontend`  
**Working branch:** `dev`  
**Primary SEO markets:** Mysore/Mysuru and Bengaluru/Bangalore; Chennai is the third priority market. Nationwide product and category discovery remains the broader strategy.

## Source files

- Coverage Drilldown export dated 15 December 2026.
- Performance on Search export dated 15 December 2026.
- A second Performance on Search ZIP was also supplied. It contains the same CSV report data and is treated as a duplicate export, not a second measurement period.

The Performance export's filter metadata says **Last 3 months**. Its daily chart file contains dates from **5 November through 12 December 2026**; use the Search Console report UI/export again if a complete three-month daily trend is required. The three-month summary shown in the user's Search Console screenshot is 68 clicks, 4.32K impressions, 1.6% CTR and average position 12.7.

## 1. Soft 404 URLs — confirmed

The Coverage Drilldown export labels the issue **Soft 404** and lists 10 affected URLs:

| URL | Last crawled |
|---|---|
| `/shop/sarees-banarasi-sarees-banarasi-tissue-organza-saree` | 2026-12-06 |
| `/shop/weddings` | 2026-12-05 |
| `/shop/pure-kanchipuram-silks-pure-kanchipuram-soft-silk-saree` | 2026-12-04 |
| `/shop/sarees-semi-kanchipuram-silks` | 2026-11-27 |
| `/shop/sarees-banarasi-sarees-banarasi-crepe-saree` | 2026-11-27 |
| `/shop/sarees-cotton-saree` | 2026-11-27 |
| `/shop/pure-kanchi-cotton-saree` | 2026-11-27 |
| `/shop/weddings-contemporary` | 2026-11-26 |
| `/shop/sarees-chiffon-saree` | 2026-11-25 |
| `/shop/sarees-linen-saree` | 2026-11-25 |

The chart in this drilldown rises from 7 affected pages on 24 November to 10 on 5 December and remains at 10 through 11 December.

### Required treatment per URL

Do not bulk-redirect these URLs. For each one, inspect the live response, API category record, active child categories, active product count, rendered content and canonical:

- If the category is active and has products or meaningful child collections, restore useful server-rendered category content and internal links.
- If the category was renamed or merged, use a permanent redirect only to a genuinely equivalent replacement.
- If the category was permanently removed and has no replacement, return a real 404 or 410 and remove it from the sitemap and internal links.
- If the API temporarily fails, do not convert a transient outage into a permanent 404/noindex state.

The current category route calls `getCategoryBySlug`; it calls `notFound()` only when the category lookup returns null. A category that exists but returns an empty product list can still render a thin collection page. This is a high-priority code path to validate against the 10 URLs before changing behavior.

## 2. Search performance — observed demand

The three-month screenshot baseline is:

| Metric | Value |
|---|---:|
| Clicks | 68 |
| Impressions | 4.32K |
| CTR | 1.6% |
| Average position | 12.7 |

The exported query table contains 389 query rows. Notable observed queries include:

| Query | Clicks | Impressions | Avg. position |
|---|---:|---:|---:|
| `kankana silks` | 7 | 144 | 1.54 |
| `saree shop mysore` | 0 | 36 | 9.14 |
| `kantara silks mysore address` | 0 | 35 | 8.66 |
| `saree shops mysore` | 0 | 32 | 9.84 |
| `kantara silks bangalore` | 0 | 28 | 6.96 |
| `rama green mysore silk saree` | 0 | 24 | 8.17 |
| `kankana silks mysore` | 3 | 22 | 1.23 |
| `saree shops in mysore` | 1 | 22 | 8.82 |
| `kankana silks reviews` | 0 | 22 | 6.05 |
| `kankana silks photos` | 0 | 20 | 4.65 |
| `silk saree shops in mysore` | 0 | 14 | 10.64 |
| `mysore silk saree in pune` | 0 | 13 | 9.08 |

Some queries contain other retailer/brand names (for example, "Kantara Silks"). Treat these as competitor/navigation query leakage, not target keywords for Kankana Silks. Do not insert competitor names into metadata or landing-page copy.

### Highest-impression pages in the export

| Page | Clicks | Impressions | CTR | Avg. position |
|---|---:|---:|---:|---:|
| Homepage | 24 | 1,261 | 1.90% | 12.39 |
| `/sarees-in/tiruchirappalli` | 4 | 136 | 2.94% | 13.99 |
| `/sarees-in/coimbatore` | 4 | 109 | 3.67% | 19.12 |
| `/shop` | 4 | 62 | 6.45% | 8.81 |
| `/sarees-in/pune` | 3 | 220 | 1.36% | 13.35 |
| `/sarees-in/nashik` | 3 | 144 | 2.08% | 10.31 |
| `/sarees-in/hubballi` | 3 | 103 | 2.91% | 6.56 |
| `/sarees-in/chandigarh` | 3 | 82 | 3.66% | 10.55 |
| `/bengaluru-sarees` | 1 | 92 | 1.09% | 20.54 |
| `/mysore-sarees` | 0 | 112 | 0% | 11.13 |
| `/hyderabad-sarees` | 0 | 73 | 0% | 20.95 |

Page-level and query-level tables are Search Console top-row exports, not a complete attribution of every site click. Do not sum these rows and compare them to the chart total.

### Geographic and device distribution

- India: 51 clicks, 3,588 impressions, 1.42% CTR, average position 11.23.
- United States: 6 clicks, 180 impressions.
- Mobile: 52 clicks, 3,595 impressions, 1.45% CTR, average position 10.63.
- Desktop: 16 clicks, 702 impressions, 2.28% CTR, average position 23.12.
- Tablet: 0 clicks, 20 impressions.

Mobile accounts for most impressions and clicks. Prioritize mobile page experience and mobile SERP snippets, while separately improving desktop visibility.

## 3. Keyword-to-page mapping

| Intent cluster | Target page | Primary keyword themes |
|---|---|---|
| Brand + store | `/` and `/mysore-sarees` | Kankana Silks, Kankana Silks Mysore, saree shop Mysore |
| Local store / local collection | `/mysore-sarees` | saree shop in Mysore, silk sarees Mysuru, Mysore silk sarees |
| Priority online market | `/bengaluru-sarees` | sarees in Bengaluru, sarees in Bangalore, silk sarees Bengaluru |
| Third priority market | `/chennai-sarees` | silk sarees Chennai, traditional sarees Chennai, online saree shopping Chennai |
| Nationwide transactional | `/shop` | silk sarees online, traditional Indian sarees, sarees online India |
| Category intent | `/shop/[slug]` | category + saree (e.g. Banarasi sarees, cotton sarees, Kanchipuram sarees) |
| Product intent | `/[category]/[product-slug]` | exact product name, weave/type, colour and product attributes |

Hyderabad remains a secondary market page unless fresh query/conversion evidence elevates it. Keep nationwide category and product pages crawlable; do not create hundreds of near-identical city pages just to repeat "sarees in [city]".

## 4. Existing implementation findings from the dev branch

- `src/app/robots.ts` publishes the sitemap and disallows API and coming-soon paths. No accidental broad disallow was observed in this file.
- `src/app/sitemap.ts` includes static pages, Mysore/Bengaluru/Chennai/Hyderabad pages, programmatic city pages, active categories and active products.
- `src/app/(with-header)/shop/[slug]/page.tsx` generates category metadata and canonical URLs. Missing category lookup returns noindex metadata and the page calls `notFound()`; empty product results are not currently treated separately.
- `src/app/(with-header)/[category]/[slug]/page.tsx` generates product metadata, canonical URLs, Product JSON-LD and breadcrumb JSON-LD. Missing products or category mismatch call `notFound()`.
- Dedicated Mysore and Bengaluru pages exist. Bengaluru page explicitly clarifies that Kankana Silks has a Mysore store and does not claim a Bengaluru physical store.
- The city landing component can render a generic fallback when category API data is unavailable. This avoids a blank screen, but a transient API failure can leave the page with only generic copy; monitor this as a potential quality risk.
- Product JSON-LD currently adds `hasMerchantReturnPolicy` and `shippingDetails` to the product offer. Search Console still reports these missing for 11 merchant listing items, so validate the deployed rendered JSON-LD and actual Google-detected entities before changing the schema.
- Do not add `aggregateRating` or `review` unless genuine, visible customer reviews and valid rating data exist. Search Console's missing-field enhancement is not permission to invent ratings.

## 5. Implementation order

1. Run the URL audit script against the 10 Soft 404 URLs; compare status, final URL, title, canonical, robots, H1 and rendered text.
2. Inspect backend category records and product counts for those exact slugs. Decide restore, equivalent redirect, or true 404/410 per URL.
3. Export the noindex URL samples separately. The supplied Coverage Drilldown ZIP only contains the Soft 404 sample; it does not identify the five noindex URLs from the earlier screenshot.
4. Audit product/category metadata completeness and uniqueness using actual API data.
5. Improve Mysore and Bengaluru page content, internal links and title/description CTR. Use Chennai as third priority.
6. Validate the live Product/Offer JSON-LD for all 11 products with Merchant listings warnings against the actual return and shipping policies.
7. Check sitemap membership, canonical targets and crawlability after fixes; inspect URLs in Search Console and monitor clicks, impressions, CTR and conversions.

## 6. Important limitations

The supplied exports do not include the five noindex URL samples, backend category/product records, page-level conversion data, or actual shipping-rate tables. Those items must be retrieved before making irreversible redirect, indexability, review-schema or shipping-schema changes.
