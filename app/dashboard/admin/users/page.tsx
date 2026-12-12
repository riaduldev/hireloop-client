import AdminUsersClient from "@/app/components/admin/AdminUsersClient"
import { getUsers } from "@/lib/actions/better-auth-users"
import type { AdminUser } from "@/types/admin"

const AdminUsersPage = async () => {
  const { users } = await getUsers()

  // Map better-auth users (id, Date fields) to the admin table shape
  const initialUsers: AdminUser[] = users.map((user) => ({
    _id: user.id,
    name: user.name ?? undefined,
    email: user.email ?? undefined,
    role: user.role ?? undefined,
    premium: (user as { premium?: boolean }).premium ?? undefined,
    banned: (user as { banned?: boolean }).banned ?? undefined,
    image: user.image ?? undefined,
    createdAt: user.createdAt
      ? user.createdAt instanceof Date
        ? user.createdAt.toISOString()
        : String(user.createdAt)
      : undefined,
  }))

  return <AdminUsersClient initialUsers={initialUsers} />
}

export default AdminUsersPage
