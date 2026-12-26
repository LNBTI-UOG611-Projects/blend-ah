const API_BASE_URL = 'http://localhost:8080/api'

// Developer registration request
export interface DeveloperRegistrationRequest {
  developerType: 'INDIVIDUAL' | 'COMPANY'
  organizationName?: string
  contactPersonName?: string
  contactNumber: string
  country: string
  address: string
  portfolioUrl?: string
  description: string
}

// Developer registration response
export interface DeveloperRegistrationResponse {
  developerId: string
  developerType: string
  status: string
  createdAt: string
  message: string
}

// Developer profile response
export interface DeveloperProfile {
  developerId: string
  userId: string
  fullName: string
  email: string
  developerType: string
  organizationName: string | null
  contactPersonName: string | null
  contactNumber: string
  country: string
  address: string
  portfolioUrl: string | null
  description: string
  status: string
  rejectionReason: string | null
  createdAt: string
  reviewedAt: string | null
}

// API error with HTTP status
export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// Common API request function
async function request<T>(
  endpoint: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      data?.message || data?.error || 'Developer API request failed.',
      response.status
    )
  }

  return data as T
}

// Register developer
export function registerDeveloper(
  requestData: DeveloperRegistrationRequest,
  token: string
): Promise<DeveloperRegistrationResponse> {
  return request<DeveloperRegistrationResponse>(
    '/developers/register',
    token,
    {
      method: 'POST',
      body: JSON.stringify(requestData),
    }
  )
}

// Get logged-in developer profile
export function getMyDeveloperProfile(
  token: string
): Promise<DeveloperProfile> {
  return request<DeveloperProfile>('/developers/me', token)
}

// Update logged-in developer profile
export function updateMyDeveloperProfile(
  requestData: DeveloperRegistrationRequest,
  token: string
): Promise<DeveloperProfile> {
  return request<DeveloperProfile>('/developers/me', token, {
    method: 'PUT',
    body: JSON.stringify(requestData),
  })
}