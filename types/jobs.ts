export type Job = {
  _id?: string
  id?: string | number
  userId?: string
  title: string
  companyName: string
  category: string
  jobType: string
  remoteAllowed: boolean
  location: string
  description?: string
  deadline: string | null
  salary: {
    min: number | null
    max: number | null
    frequency: string
  }
  responsibilities?: string[]
  qualifications?: string[]
  createdAt?: string
  status?: string
  applicantsCount?: number
  candidatesCount?: number
  applicationsCount?: number
}

export type ApplicationStatus =
  "Applied" | "Review" | "Shortlisted" | "Interview" | "Offered" | "Rejected"

export type ApplicationData = {
  _id?: string
  id: string
  userId: string
  applicantId?: string
  jobId: string
  jobTitle: string
  jobType: string
  workMode: string
  companyName: string
  status: ApplicationStatus
  appliedLabel: string
  appliedAt: string
  archived: boolean
  location: string
  salary: string
  coverLetter: string
}
