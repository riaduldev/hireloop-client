export interface CompanyProfile {
  recruiterId: string
  name: string
  industry?: string
  size?: string
  type?: string
  foundedYear?: string
  website?: string
  about?: string
  email?: string
  phone?: string
  country?: string
  city?: string
  address?: string
  socials: {
    linkedin?: string
    facebook?: string
    twitter?: string
    github?: string
  }
  benefits?: string[]
}

export type PublicCompanySummary = {
  recruiterId: string
  name: string
  industry?: string
  size?: string
  foundedYear?: string
  city?: string
  country?: string
  website?: string
  about?: string
  benefits?: string[]
}
