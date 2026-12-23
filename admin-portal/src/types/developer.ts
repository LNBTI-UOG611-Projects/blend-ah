
export interface Developer {
  developerId: string
  userId: string
  fullName: string
  email: string
  developerType: 'INDIVIDUAL' | 'COMPANY'
  organizationName: string | null
  contactPersonName: string | null
  contactNumber: string
  country: string
  address: string
  portfolioUrl: string | null
  description: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  rejectionReason: string | null
  createdAt: string | null
  reviewedAt: string | null
}
