import AdminBadge, { BadgeTone } from "@/components/admin/AdminBadge"

/** Single source of truth for role → badge tone, shared across admin pages */
const ROLE_TONES: Record<string, BadgeTone> = {
  seeker: "neutral",
  recruiter: "violet",
  admin: "amber",
}

interface RoleBadgeCellProps {
  role?: string
}

/** Read-only role badge for an admin table row (see RoleToggle for editing) */
export default function RoleBadgeCell({ role }: RoleBadgeCellProps) {
  return (
    <AdminBadge tone={ROLE_TONES[role ?? ""] ?? "neutral"}>
      {role || "Unassigned"}
    </AdminBadge>
  )
}
