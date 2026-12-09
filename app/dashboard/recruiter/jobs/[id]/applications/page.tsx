import { notFound, redirect } from "next/navigation"

import JobApplicationsClient from "@/app/components/JobApplicationsClient"
import { getJobById } from "@/lib/api/jobs"
import { getSession } from "@/lib/core/server"

interface JobApplicationsPageProps {
  params: Promise<{ id: string }>
}

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/

export default async function JobApplicationsPage({
  params,
}: JobApplicationsPageProps) {
  const session = await getSession()

  if (!session?.user) {
    redirect("/sign-in")
  }

  const { id } = await params

  // Reject malformed ids up front (avoids a failing ObjectId lookup)
  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound()
  }

  let job
  try {
    job = await getJobById(id)
  } catch (err) {
    console.error("Failed to load job for applications page:", err)
    notFound()
  }

  // Fail closed: only the recruiter who posted the job may view its applicants
  if (!job || String(job.userId ?? "") !== session.user.id) {
    notFound()
  }

  return <JobApplicationsClient jobId={id} jobTitle={job.title} />
}
