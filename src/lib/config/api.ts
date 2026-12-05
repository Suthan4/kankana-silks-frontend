/**
 * Single source of truth for the storefront API origin.
 *
 * NEXT_PUBLIC_API_URL is injected at build time by the deployment environment:
 * - Production: https://api.kankanasilks.com/api
 * - QA/Preview: https://qa.api.kankanasilks.com/api
 *
 * Keep the value as a plain URL (no quotes, Markdown links, or trailing path
 * fragments). Do not hardcode either environment in application modules.
 */
const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

if (!configuredApiUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is required. Set it in the frontend deployment environment before building.",
  );
}

let parsedApiUrl: URL;

try {
  parsedApiUrl = new URL(configuredApiUrl);
} catch {
  throw new Error(
    "NEXT_PUBLIC_API_URL must be an absolute URL, for example https://api.kankanasilks.com/api.",
  );
}

if (parsedApiUrl.protocol !== "https:" && parsedApiUrl.hostname !== "localhost") {
  throw new Error("NEXT_PUBLIC_API_URL must use HTTPS outside localhost.");
}

export const API_BASE_URL = `${parsedApiUrl.origin}${parsedApiUrl.pathname.replace(/\\/+$/, "")}`;

/**
 * Include this value in client/server cache keys so QA and production data
 * cannot share a cache entry if deployments use a shared cache backend.
 */
export const API_CACHE_NAMESPACE = API_BASE_URL.toLowerCase();
