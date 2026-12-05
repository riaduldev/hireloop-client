"use client"

import { useParams, useRouter } from "next/navigation"
import JobDetailsDialog from "@/app/components/JobDetailsDialog"

const JobDetailsPage = () => {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  return (
    <div className="min-h-screen bg-[#08080c]">
      <JobDetailsDialog
        jobId={id}
        open={true}
        onOpenChange={(open) => {
          if (!open) router.push("/dashboard/recruiter/jobs")
        }}
      />
    </div>
  )
}

export default JobDetailsPage
