
export interface AuthUser {
  userId: string
  fullName: string
  email: string
  role: string
}

export interface AuthResponse {
  message: string
  userId: string
  fullName: string
  email: string
  role: string
  accessToken: string
  tokenType: string
  expiresIn: number
}

const AUTH_STORAGE_KEY = 'blendah_admin_auth'

export function getStoredAuth(): AuthResponse | null {
  const stored = sessionStorage.getItem(AUTH_STORAGE_KEY)

  if (!stored) return null

  try {
    const auth: AuthResponse = JSON.parse(stored)

    if (!auth.accessToken || auth.role !== 'ADMIN') {
      sessionStorage.removeItem(AUTH_STORAGE_KEY)
      return null
    }

    return auth
  } catch {
    sessionStorage.removeItem(AUTH_STORAGE_KEY)
    return null
  }
}

export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? 'Invalid email or password.'
        : 'Login failed. Please try again.'
    )
  }

  const auth: AuthResponse = await response.json()

  if (auth.role !== 'ADMIN') {
    throw new Error('Access denied. Admin account required.')
  }

  if (!auth.accessToken) {
    throw new Error('Login token was not received.')
  }

  sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))

  return auth
}

export function getAccessToken(): string | null {
  return getStoredAuth()?.accessToken ?? null
}

export async function logout(): Promise<void> {
  const auth = getStoredAuth()

  try {
    if (auth?.accessToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `${auth.tokenType || 'Bearer'} ${auth.accessToken}`,
        },
      })
    }
  } finally {
    sessionStorage.removeItem(AUTH_STORAGE_KEY)
  }
}
