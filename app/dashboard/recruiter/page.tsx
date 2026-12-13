import RecruiterDashboard from "@/app/components/recruiter/RecruiterDashboard"
import { getRecruiterDashboard } from "@/lib/actions/recruiter-dashboard"

export default async function RecruiterDashboardPage() {
  const data = await getRecruiterDashboard()

  return <RecruiterDashboard data={data} />
}
