export type Job = {
  _id?: string
  id?: string | number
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
}


export type ApplicationData = {
  jobId: string
  applicantId: string
  coverLetter: string
  jobTitle: string
  companyName: string
  email: string
  appliedAt: string
  status: "pending" | "reviewed" | "accepted" | "rejected"
}