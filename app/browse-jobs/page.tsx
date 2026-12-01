import { getJobs } from "@/lib/api/jobs"
import { JobFormData } from "../dashboard/recruiter/jobs/new/page";

export type Job = JobFormData & {
  _id: string;
}


const BrowseJobsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) => {
  const search = await searchParams
  const urlSearch = new URLSearchParams(search as Record<string, string>)
  const query = urlSearch.toString()
  console.log("search params", query)

  const jobs:Job[] = await getJobs(query)

  return (
    <div>
      <h1>Browse jobs page</h1>
      <ul>
        {
          jobs.map((job) => {
          return  <li key={job._id}>{job.title}</li>
          })
        }
      </ul>
    </div>
  )
}

export default BrowseJobsPage
