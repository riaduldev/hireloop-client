import AdminBadge from "@/components/admin/AdminBadge"

interface PlanBadgeCellProps {
  premium?: boolean
}

/** Premium/Free plan badge for an admin table row */
export default function PlanBadgeCell({ premium }: PlanBadgeCellProps) {
  return (
    <AdminBadge tone={premium ? "emerald" : "neutral"}>
      {premium ? "Premium" : "Free"}
    </AdminBadge>
  )
}
