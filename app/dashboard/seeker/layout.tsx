import { requireRole } from "@/lib/core/server"

const SeekerDashboardPage = async ({
  children,
}: {
  children: React.ReactNode
}) => {
  await requireRole("seeker")
  return children
}

export default SeekerDashboardPage
