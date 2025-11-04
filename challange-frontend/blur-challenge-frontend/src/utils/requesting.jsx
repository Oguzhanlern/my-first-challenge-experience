const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "")

function buildUrl(endpoint) {
  if (!endpoint) return ""
  if (/^https?:\/\//i.test(endpoint)) return endpoint
  const ep = endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  return `${API_BASE}${ep}`
}

export async function simpleAPICall({
  endpoint,
  body = undefined,
  method = "POST",
  options = {},
  verbose = false,
}) {
  const url = buildUrl(endpoint)

  const headers = new Headers(options.headers || {})
  const upperMethod = (method || "POST").toUpperCase()

  let finalBody = body

  if (upperMethod === "GET" || upperMethod === "HEAD") {
    finalBody = undefined
  } else {
    const isPlainObject =
      body &&
      typeof body === "object" &&
      !(body instanceof FormData) &&
      !(body instanceof Blob)
    if (isPlainObject) {
      if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json")
      finalBody = JSON.stringify(body)
    }
  }

  const res = await fetch(url, {
    method: upperMethod,
    body: finalBody,
    ...options,
    headers,
  })

  const contentType = res.headers.get("content-type") || ""
  const isJson = contentType.includes("application/json")
  const parsed = isJson ? await res.json().catch(() => ({})) : await res.text().catch(() => "")

  if (!res.ok) {
    let message =
      (parsed && (parsed.message || parsed.detail)) ||
      (parsed && parsed.errors && JSON.stringify(parsed.errors)) ||
      (typeof parsed === "string" && parsed) ||
      `HTTP ${res.status}`

    const error = new Error(message)
    error.status = res.status
    error.payload = parsed
    throw error
  }

  if (verbose && (parsed?.status || parsed?.message)) {
    console.log(parsed.status, parsed.message)
  }

  return parsed?.data ?? parsed
}

export const apiGet = (endpoint, options = {}) =>
  simpleAPICall({ endpoint, method: "GET", options })

export const apiPost = (endpoint, body, options = {}) =>
  simpleAPICall({ endpoint, body, method: "POST", options })

export const apiPatch = (endpoint, body, options = {}) =>
  simpleAPICall({ endpoint, body, method: "PATCH", options })

export const apiDelete = (endpoint, options = {}) =>
  simpleAPICall({ endpoint, method: "DELETE", options })
