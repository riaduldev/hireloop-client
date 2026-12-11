export interface AdminUser {
  _id: string
  name?: string
  email?: string
  role?: string
  premium?: boolean
  banned?: boolean
  createdAt?: string
  image?: string
}

export interface PaymentRecord {
  _id?: string
  sessionId?: string
  status?: string
  payment_status?: string
  payment_date?: string
  customer_email?: string
  userId?: string
  payment_intent?: string
}

export interface AdminStats {
  totalUsers: number
  seekers: number
  recruiters: number
  admins: number
  totalJobs: number
  activeJobs: number
  totalApplications: number
  totalPayments: number
  successfulPayments: number
  recentUsers: AdminUser[]
  recentJobs: {
    _id: string
    title: string
    companyName: string
    status: string
    createdAt?: string
  }[]
}

export interface CompanySummary {
  name: string
  jobCount: number
  categories: string[]
  locations: string[]
  latestJob?: string
}

export type PublicUserProfile = {
  _id?: string
  name?: string
  email?: string
  role?: string
  premium?: boolean
  banned?: boolean
  createdAt?: string
  image?: string
}
