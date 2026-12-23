
import { ENDPOINTS } from '../config/api';
import { apiRequest } from './client';

export type DeveloperType = 'INDIVIDUAL' | 'COMPANY';

export interface DeveloperRegistrationRequest {
  developerType: DeveloperType;
  organizationName?: string | null;
  contactPersonName?: string | null;
  contactNumber: string;
  country: string;
  address: string;
  portfolioUrl?: string | null;
  description: string;
}

export interface DeveloperRegistrationResponse {
  developerId: string;
  developerType: DeveloperType;
  status: 'PENDING';
  createdAt: string;
  message: string;
}

export const registerDeveloper = (
  details: DeveloperRegistrationRequest
) =>
  apiRequest<DeveloperRegistrationResponse>(
    ENDPOINTS.developerRegister,
    {
      method: 'POST',
      body: details,
    }
  );
