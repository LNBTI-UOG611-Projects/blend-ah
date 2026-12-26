// One place for all Admin Portal requests.
// Adds "Authorization: Bearer <token>" and ends the session when the token stops working.

const TOKEN_KEY = 'blendah.adminToken'

let onSessionEnded: ((message: string) => void) | null = null

// sessionStorage: the login survives a page refresh but not closing the tab
export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token)
  } else {
    sessionStorage.removeItem(TOKEN_KEY)
  }
}

/** AdminAuthProvider registers this so an expired session returns to the login page. */
export function setSessionEndedHandler(handler: ((message: string) => void) | null) {
  onSessionEnded = handler
}

/** Reads {"error": "..."} or {"message": "..."} from a failed response. */
export async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.clone().json()
    return data.error || data.message || fallback
  } catch {
    return fallback
  }
}

/** Same as fetch(), but logged in. */
export async function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const token = getToken()
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(url, { ...init, headers })

  if (token && (response.status === 401 || response.status === 403)) {
    const message = await readError(response, 'Please log in again.')
    // 403 usually means "not allowed", which must not log the admin out
    if (response.status === 401 || /deactivated/i.test(message)) {
      onSessionEnded?.(message)
    }
  }
  return response
}

/** Sends and receives JSON. Throws an Error with the server's message if it fails. */
export async function apiJson<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await apiFetch(url, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    throw new Error(await readError(response, `Request failed (${response.status})`))
  }
  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}
