"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Users } from "lucide-react"
import { toast } from "sonner"

import ApplicantsTable from "@/components/applications/ApplicantsTable"
import { Button } from "@/components/ui/button"
import {
  getApplicationsByJob,
  updateApplicationStatus,
} from "@/lib/api/applications"
import { getUserById} from "@/lib/api/users"
import { ApplicationData, ApplicationStatus } from "@/types/jobs"
import { PublicUserProfile } from "@/types/admin"

interface JobApplicationsClientProps {
  jobId: string
  jobTitle: string
}

export default function JobApplicationsClient({
  jobId,
  jobTitle,
}: JobApplicationsClientProps) {
  const router = useRouter()

  const [applications, setApplications] = useState<ApplicationData[]>([])
  const [applicantMap, setApplicantMap] = useState<
    Record<string, PublicUserProfile>
  >({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const loadApplications = async () => {
      try {
        const apps = await getApplicationsByJob(jobId)

        if (!isMounted) return
        setApplications(apps)

        // Resolve applicant name/email (one lookup per unique applicant)
        const applicantIds = [
          ...new Set(
            apps
              .map((app) => String(app.applicantId ?? app.userId ?? ""))
              .filter(Boolean)
          ),
        ]

        const entries = await Promise.all(
          applicantIds.map(
            async (id): Promise<readonly [string, PublicUserProfile]> => {
              try {
                return [id, await getUserById(id)]
              } catch (err) {
                // A failed profile lookup should not break the whole page
                console.error(`Failed to load applicant ${id}:`, err)
                return [id, {}]
              }
            }
          )
        )

        if (!isMounted) return
        setApplicantMap(Object.fromEntries(entries))
      } catch (err) {
        console.error("Failed to load applications:", err)

        if (isMounted) {
          setError("Failed to load applications. Please try again.")
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadApplications()

    return () => {
      isMounted = false
    }
  }, [jobId])

  // Optimistically reflect the recruiter's choice, revert if the API rejects it
  const handleStatusChange = async (
    applicationId: string,
    status: ApplicationStatus
  ) => {
    const previous = applications.find(
      (app) => String(app._id ?? "") === applicationId
    )

    if (!previous || previous.status === status) return

    setUpdatingId(applicationId)
    setApplications((prev) =>
      prev.map((app) =>
        String(app._id ?? "") === applicationId ? { ...app, status } : app
      )
    )

    try {
      await updateApplicationStatus(applicationId, status)
      toast.success(`Status updated to ${status}`)
      console.log(status);
    } catch (err) {
      console.error("Status update failed:", err)
      setApplications((prev) =>
        prev.map((app) =>
          String(app._id ?? "") === applicationId
            ? { ...app, status: previous.status }
            : app
        )
      )
      toast.error("Could not update status. Please try again.")
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-8">
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/recruiter/jobs")}
            className="w-fit border-white/10 bg-transparent text-neutral-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Jobs
          </Button>

          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Applicants
            </h1>

            <p className="mt-1.5 text-sm text-neutral-400">
              {jobTitle}
              {!loading && !error && (
                <>
                  {" · "}
                  {applications.length}{" "}
                  {applications.length === 1 ? "applicant" : "applicants"}
                </>
              )}
            </p>
          </div>
        </div>

        {/* Content Container */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          {/* Loading */}
          {loading && (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#5c53fe] border-t-transparent" />
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-4 text-center">
              <p className="text-sm text-red-400">{error}</p>

              <Button
                onClick={() => window.location.reload()}
                className="mt-4 bg-[#5c53fe] text-white hover:bg-[#4b42e8]"
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && applications.length === 0 && (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-4 text-center">
              <Users className="mb-4 h-12 w-12 text-neutral-500" />

              <h3 className="text-lg font-semibold">No applications yet</h3>

              <p className="mt-1.5 text-sm text-neutral-400">
                When candidates apply to this job, they&apos;ll appear here.
              </p>
            </div>
          )}

          {/* Applicants Table */}
          {!loading && !error && applications.length > 0 && (
            <ApplicantsTable
              applications={applications}
              applicantMap={applicantMap}
              onStatusChange={handleStatusChange}
              updatingId={updatingId}
            />
          )}
        </div>

        {/* Table Footer */}
        {!loading && !error && applications.length > 0 && (
          <div className="mt-4 text-sm text-neutral-400">
            Showing {applications.length}{" "}
            {applications.length === 1 ? "applicant" : "applicants"}
          </div>
        )}
      </div>
    </section>
  )
}
