/**
 * Fetches the JWT token from the server-side cookie via a lightweight
 * Next.js API route, then caches it for the lifetime of the page.
 *
 * Because the token cookie is httpOnly, client JS cannot read it directly.
 * This helper calls /api/auth/token once per session and memoizes the value.
 */
let _cachedToken: string | null = null;

export async function getToken(): Promise<string | null> {
  if (_cachedToken) return _cachedToken;
  try {
    const res = await fetch("/api/auth/token");
    if (!res.ok) return null;
    const data = await res.json();
    _cachedToken = data.token ?? null;
    return _cachedToken;
  } catch {
    return null;
  }
}

export function clearTokenCache() {
  _cachedToken = null;
}

export async function authFetch(
  input: RequestInfo,
  init: RequestInit = {}
): Promise<Response> {
  const token = await getToken();
  const headers = new Headers((init.headers as HeadersInit) ?? {});
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(input, { ...init, headers });
}
