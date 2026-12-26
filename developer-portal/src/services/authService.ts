
const API_BASE_URL = 'http://localhost:8080/api'

export interface LoginRequest {
  email: string
  password: string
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

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
}

export interface RegisterResponse {
  message: string
  userId: string
}

// Login existing account
export async function login(
  credentials: LoginRequest
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || data?.error || 'Login failed. Please try again.')
  }

  return data as AuthResponse
}

// Register a new developer portal account
export async function registerAccount(
  request: RegisterRequest
): Promise<RegisterResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || 'Registration failed. Please try again.'
    )
  }

  return data as RegisterResponse
}
