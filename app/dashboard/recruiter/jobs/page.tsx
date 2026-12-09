
import JobsClient from "@/app/components/JobsClient"
import { getSession } from "@/lib/core/server"


export default async function JobsPage() {
  const session = await getSession()

  const recruiterId = session?.user.id ?? ""

  return <JobsClient recruiterId={recruiterId} />
}
