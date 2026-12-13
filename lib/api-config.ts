/**
 * Single source of truth for the HireLoop API origin.
 *
 * Deployment gotcha: an env value saved without a protocol
 * (e.g. `hireloop-sarver-six.vercel.app`) makes `fetch` throw
 * "Failed to parse URL". Normalize once here so every caller is safe.
 */
const LOCAL_API_BASE_URL = "http://localhost:5000"

function normalizeApiBaseUrl(value?: string | null) {
  const raw = value?.trim()

  if (!raw) return LOCAL_API_BASE_URL

  const withProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw)
    ? raw
    : `https://${raw}`

  return withProtocol.replace(/\/+$/, "")
}

/**
 * Server-side API origin. `API_BASE_URL` is runtime-only, so it can be
 * changed in Vercel without rebuilding; it falls back to the public value
 * used by older deployments.
 */
export const API_BASE_URL = normalizeApiBaseUrl(
  process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL
)
