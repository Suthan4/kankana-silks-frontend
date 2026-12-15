#!/usr/bin/env node

/**
 * Inspect the exact URLs flagged as Soft 404 in the 15 Dec 2026 GSC export.
 * Run: node scripts/seo/gsc-url-audit.mjs
 *
 * This is a diagnostic only. It does not change redirects, metadata or content.
 */

const origin = "https://www.kankanasilks.com";
const paths = [
  "/shop/sarees-banarasi-sarees-banarasi-tissue-organza-saree",
  "/shop/weddings",
  "/shop/pure-kanchipuram-silks-pure-kanchipuram-soft-silk-saree",
  "/shop/sarees-semi-kanchipuram-silks",
  "/shop/sarees-banarasi-sarees-banarasi-crepe-saree",
  "/shop/sarees-cotton-saree",
  "/shop/pure-kanchi-cotton-saree",
  "/shop/weddings-contemporary",
  "/shop/sarees-chiffon-saree",
  "/shop/sarees-linen-saree",
];

function match(html, expression) {
  return html.match(expression)?.[1]?.trim() ?? "";
}

function stripTags(value) {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

async function inspect(path) {
  const url = new URL(path, origin);
  try {
    const response = await fetch(url, {
      redirect: "follow",
      headers: { "user-agent": "KankanaSilks-SEO-Audit/1.0" },
      signal: AbortSignal.timeout(20000),
    });
    const html = await response.text();
    const canonical = match(
      html,
      /<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i,
    ) || match(
      html,
      /<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["'][^>]*>/i,
    );
    const robots = match(
      html,
      /<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']+)["'][^>]*>/i,
    ) || match(
      html,
      /<meta\b[^>]*content=["']([^"']+)["'][^>]*name=["']robots["'][^>]*>/i,
    );
    const title = match(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
    const description = match(
      html,
      /<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i,
    ) || match(
      html,
      /<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i,
    );
    const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
      .map((item) => stripTags(item[1]))
      .filter(Boolean);
    const text = stripTags(html);
    return {
      requestedUrl: url.href,
      status: response.status,
      finalUrl: response.url,
      contentType: response.headers.get("content-type") ?? "",
      title: stripTags(title),
      description,
      canonical,
      robots,
      h1,
      visibleTextCharacters: text.length,
      bodyPreview: text.slice(0, 500),
    };
  } catch (error) {
    return {
      requestedUrl: url.href,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

const results = await Promise.all(paths.map(inspect));
console.log(JSON.stringify(results, null, 2));
if (results.some((result) => result.error || result.status >= 500)) {
  process.exitCode = 1;
}
