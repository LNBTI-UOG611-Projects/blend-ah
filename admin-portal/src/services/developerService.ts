
import { getAccessToken } from './authService'
import type { Developer } from '../types/developer'

async function developerRequest(
  url: string,
  options: RequestInit = {}
) {
  const token = getAccessToken()

  if (!token) {
    throw new Error('Your session has expired. Please log in again.')
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })

  if (response.status === 401 || response.status === 403) {
    throw new Error('Access denied. Please check your admin session.')
  }

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || 'Developer request failed.')
  }

  return response
}

export async function getDevelopers(
  status = 'ALL'
): Promise<Developer[]> {
  const response = await developerRequest(
    `/api/developers/admin?status=${encodeURIComponent(status)}`
  )

  return response.json() as Promise<Developer[]>
}

export async function approveDeveloper(
  developerId: string
): Promise<Developer> {
  const response = await developerRequest(
    `/api/developers/admin/${encodeURIComponent(developerId)}/approve`,
    { method: 'PATCH' }
  )

  return response.json() as Promise<Developer>
}

export async function rejectDeveloper(
  developerId: string,
  reason: string
): Promise<Developer> {
  const response = await developerRequest(
    `/api/developers/admin/${encodeURIComponent(developerId)}/reject`,
    {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    }
  )

  return response.json() as Promise<Developer>
}
