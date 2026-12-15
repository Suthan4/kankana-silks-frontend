# Kankana Silks — SEO audit and India keyword map

**Audit date:** 15 December 2026  
**Website:** https://www.kankanasilks.com  
**Repository reviewed:** `Suthan4/kankana-silks-frontend`  
**Primary market strategy:** Mysore/Mysuru and Bengaluru/Bangalore  
**Geographic coverage:** Nationwide India, with secondary city clusters

> This is a baseline audit from the supplied Google Search Console screenshots and the 15 December 2026 Page Indexing export, plus a code review of the current Next.js SEO implementation. Keyword groups below are intent mappings, not search-volume claims. Search-volume and competitor validation still require a connected DataForSEO/Ahrefs data source or exported keyword data.

## 1. Search Console baseline

The supplied Performance screenshot (three-month view) shows:

| Metric | Observed value |
|---|---:|
| Total clicks | 68 |
| Total impressions | 4.32K |
| Average CTR | 1.6% |
| Average position | 12.7 |

The Insights screenshots show early click activity for:
- Homepage: `/` — 22 clicks in the Top view; trending-up view shows +20.
- `/sarees-in/coimbatore` — 4 clicks.
- `/sarees-in/tiruchirappalli` — 4 clicks.
- `/shop` — 4 clicks.
- `/sarees-in/chandigarh` — 3 clicks.

These are early signals only; the screenshots do not include the actual query strings, impressions, or conversion data for each URL.

## 2. Indexing and crawl findings

The submitted `/sitemap.xml` is marked **Success**, last read 9 December 2026, with **222 discovered pages** in the supplied screenshot.

The supplied Page Indexing export reports:

| Reason | URLs |
|---|---:|
| Soft 404 | 10 |
| Excluded by `noindex` tag | 5 |
| Blocked by `robots.txt` | 1 |
| Discovered — currently not indexed | 7 |
| Server error (5xx) | 0 |
| Not found (404) | 0 |

The chart shows a large indexed-page increase around 24 November (from 15 to 200), followed by approximately 214–215 indexed pages through 11 December. The export does not include the URL list for each exclusion reason, so individual causes cannot be assigned from this file alone.

**Required next diagnostic:** export the affected URL samples from Search Console for Soft 404, noindex, robots-blocked, and discovered-not-indexed. Do not bulk-submit or force-index URLs until each page's intended status is confirmed.

### Priority investigation

1. **10 Soft 404 URLs — highest priority.** Check HTTP status, rendered HTML, product/category availability, empty API responses, and whether the page has unique useful content. Return a real 404/410 for removed content; restore useful content or redirect only when a genuinely equivalent destination exists.
2. **5 noindex URLs.** Confirm they are intentionally private/utility pages. If any are commercial landing pages or products, remove the accidental noindex at the source.
3. **1 robots-blocked URL.** Confirm whether the blocked URL should be crawlable. A robots block can prevent Google from seeing a page-level noindex directive.
4. **7 discovered-not-indexed URLs.** Improve internal links and page usefulness, and verify canonical/status/rendered content before requesting recrawl.

## 3. Rich results and merchant listing findings

The supplied Product snippets report shows **11 valid, 0 invalid** items, with 11 items flagged for missing `aggregateRating` and `review`.

The Merchant listings report shows **11 valid, 0 invalid** items, with 11 items flagged for missing `hasMerchantReturnPolicy` and `shippingDetails`.

Actions:
- Do **not** add fabricated review counts, star ratings, or aggregate ratings. Add review markup only when genuine, visible product reviews exist and are represented accurately in the page.
- The published return policy says requests must be raised within 24 hours of delivery and return shipping fees depend on whether the case is seller-fault or customer-fault. The Organization schema now links to the canonical `/return-policy` page through `hasMerchantReturnPolicy.merchantReturnLink`.
- The published shipping policy says order processing is 1–3 business days, estimated delivery is 3–8 business days after dispatch, and charges vary by courier, destination, and actual/volumetric weight. Do not add a made-up flat shipping price. A complete Google shipping policy schema needs accurate shipping conditions/rates; obtain the actual rate logic or a supported rate table before adding it.
- Re-test product pages in Rich Results Test after deployment and monitor the Merchant listings report after Google recrawls.

## 4. Existing SEO implementation review

### Already present
- Canonical host is consistently set to `https://www.kankanasilks.com`.
- Root metadata includes India-wide delivery positioning and the main saree product families.
- `robots.ts` publishes the sitemap and blocks API/coming-soon paths.
- Dynamic sitemap includes static pages, dedicated city pages, city SEO pages, categories, and active products.
- Dedicated landing pages exist for Mysore, Bengaluru, Chennai, and Hyderabad.
- A nationwide city discovery section links to primary, metro, and regional city pages.
- Product pages use canonical URLs, metadata, Product JSON-LD, and BreadcrumbList JSON-LD.
- The Organization/ClothingStore graph already identifies the Mysore store and its India-wide service area.

### Issues identified and corrected in this branch
- The dynamic `/sarees-in/[city]` route stored curated titles in `citySeoEntries` but ignored them, generating the same generic title pattern for every city. The route now uses the curated city title (without duplicating the brand suffix), retains city-specific description/canonical/OG metadata, and includes the configured focus term in its keyword metadata.
- Organization structured data did not reference the published return policy. It now includes `hasMerchantReturnPolicy.merchantReturnLink` pointing to `/return-policy`.

### Still requires URL-level verification
- The 10 Soft 404s and the 5 noindex URLs cannot be fixed responsibly without their exact URL samples.
- City pages share a common layout and some repeated explanatory copy. Keep the two primary city pages substantially differentiated with genuine store/local information, relevant live products/categories, original FAQs, and real delivery information. Do not scale near-identical city copy merely to create more indexed URLs.
- Check whether every sitemap URL returns 200, has a self-referencing canonical, is indexable, and contains meaningful server-rendered content.
- Check whether category and product sitemap entries match the exact public route shape and active product/category state.

## 5. Keyword-to-page mapping

### Primary market 1 — Mysore / Mysuru

**Landing page:** `/mysore-sarees`  
**Intent:** local store discovery + online shopping.

| Cluster | Target phrases |
|---|---|
| Core local | sarees in Mysore; saree shop in Mysore; silk sarees in Mysore; Mysore saree shop |
| Spelling variants | sarees in Mysuru; silk sarees in Mysuru; Mysuru saree collection |
| Product type | Kanchipuram sarees in Mysore; Banarasi sarees in Mysore; Paithani sarees Mysore; Mysore silk sarees |
| Occasion | bridal sarees Mysore; wedding sarees Mysore; traditional sarees Mysore |
| Local store | saree shop Vijayanagar Mysore; Kankana Silks Mysore |

### Primary market 2 — Bengaluru / Bangalore

**Landing page:** `/bengaluru-sarees`  
**Intent:** high-value online shopping and delivery discovery. Do not imply a Bengaluru physical store.

| Cluster | Target phrases |
|---|---|
| Core local | silk sarees in Bengaluru; silk sarees in Bangalore; premium sarees Bengaluru; sarees online Bangalore |
| Spelling variants | Bengaluru saree collection; Bangalore saree shopping online |
| Product type | Kanchipuram sarees Bengaluru; Kanjivaram sarees Bangalore; Banarasi sarees Bengaluru; Paithani sarees Bangalore; Mysore silk sarees Bengaluru |
| Occasion | bridal sarees Bangalore; wedding sarees Bengaluru; designer sarees Bangalore |

### Nationwide India — category and product intent

**Page ownership:** category pages for broad product-family searches; individual product pages for specific designs; homepage for brand + broad discovery.

| Cluster | Target phrases | Preferred destination |
|---|---|---|
| Broad transactional | buy silk sarees online India; premium silk sarees online; traditional sarees online India | Relevant category/shop page |
| Kanchipuram | Kanchipuram silk sarees online; Kanjivaram sarees online India | Kanchipuram category |
| Banarasi | Banarasi sarees online; Banarasi silk sarees online | Banarasi category |
| Paithani | Paithani sarees online India | Paithani category |
| Mysore silk | Mysore silk sarees online India | Mysore silk category |
| Bridal/wedding | bridal silk sarees online; wedding sarees online India | Bridal/wedding category if present |
| Handloom | handloom sarees online India | Handloom category if present |
| Product-specific | Exact product name + saree; weave/design/colour + saree | Product detail URL |

Only map a cluster to a category page when that category exists, is active, has meaningful inventory, and returns a useful indexable page.

### Secondary city expansion

Keep nationwide coverage, but do not treat every city page as equally important. Existing dedicated pages for Chennai and Hyderabad can remain secondary expansion targets. Use the Search Console click signals to test Coimbatore, Tiruchirappalli, and Chandigarh as additional regional opportunities. Prioritise them based on query impressions, clicks, conversions, and actual delivery serviceability—not city population alone.

**Existing route families:**
- Primary: `/mysore-sarees`, `/bengaluru-sarees`
- Secondary dedicated pages: `/chennai-sarees`, `/hyderabad-sarees`
- Regional pages: `/sarees-in/{city}`

Avoid creating a second URL for the same city/intent unless it serves a clearly different purpose. Keep canonical tags self-referencing for distinct pages and consolidate genuine duplicates.

## 6. Implementation and validation checklist

### Code completed in this branch
- [x] Use curated city titles in dynamic city-page metadata.
- [x] Keep city-specific canonical and Open Graph URL values.
- [x] Include the configured city focus term in keyword metadata.
- [x] Reference the published return policy in Organization structured data.

### Next implementation batch
- [ ] Export exact Search Console URL samples for the 10 Soft 404s, 5 noindex URLs, 1 robots-blocked URL, and 7 discovered-not-indexed URLs.
- [ ] Resolve each URL based on its intended lifecycle (restore, redirect to an equivalent URL, or return 404/410).
- [ ] Review primary Mysore/Bengaluru page copy and add only verifiable local details and useful product/category links.
- [ ] Confirm all active category/product pages have unique title, description, canonical, and useful server-rendered content.
- [ ] Add review markup only after genuine reviews are displayed on the page.
- [ ] Obtain actual shipping rate rules from the checkout/Shiprocket integration before adding ShippingService schema.
- [ ] Validate Product, BreadcrumbList, Organization, return-policy, and shipping-policy markup in Google's Rich Results Test.
- [ ] Validate sitemap URLs, robots.txt, canonicals, and representative page rendering.
- [ ] Submit sitemap after deployment and request indexing for a small set of corrected priority URLs.
- [ ] Compare Search Console query/page performance weekly; use CTR and conversion data to decide which page titles and clusters to improve.

## 7. Success measures

Track these by page group, not just sitewide:
- Organic clicks and impressions for Mysore and Bengaluru landing pages.
- CTR and average position for the primary keyword clusters.
- Search Console indexing status for sitemap URLs.
- Soft 404 and accidental noindex counts trending toward zero.
- Valid Product and Merchant listing items, without fabricated optional fields.
- Organic product views, add-to-cart, checkout starts, and purchases from organic landing pages.

**Important:** 68 clicks and 4.32K impressions are the supplied three-month baseline, not a forecast. Search volume, competitor difficulty, and revenue impact have not been validated from a keyword database in this audit.
