// One place for all backend requests.
// Adds "Authorization: Bearer <token>" automatically once the user is logged in.

let authToken: string | null = null;
let onSessionEnded: (() => void) | null = null;

/** Called by AuthContext when the user logs in or out. */
export function setAuthToken(token: string | null) {
  authToken = token;
}

/** AuthContext registers this so an expired/deactivated session logs the user out. */
export function setSessionEndedHandler(handler: (() => void) | null) {
  onSessionEnded = handler;
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  form?: FormData; // for file uploads (sent as multipart/form-data)
  auth?: boolean; // send the token? (default true)
};

export async function apiRequest<T = any>(
  url: string,
  { method = 'GET', body, form, auth = true }: RequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  // For FormData, fetch sets the multipart Content-Type (with boundary) itself
  if (body !== undefined && !form) headers['Content-Type'] = 'application/json';
  const sentToken = auth && !!authToken;
  if (sentToken) headers.Authorization = `Bearer ${authToken}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
  } catch {
    throw new Error('Could not connect to the server. Is the backend running?');
  }

  // read as text first, because the server might not send JSON
  const text = await response.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  const message: string =
    data?.error || data?.message || `Request failed (HTTP ${response.status})`;

  // Token expired / logged out elsewhere, or account deactivated -> end the session
  if (sentToken && (response.status === 401 || (response.status === 403 && /deactivated/i.test(message)))) {
    onSessionEnded?.();
  }

  if (!response.ok) {
    throw new Error(message);
  }
  return data as T;
}
