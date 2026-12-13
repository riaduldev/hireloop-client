"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { ensureMongoConnection } from "@/lib/mongo"
import type { UserRole } from "@/lib/actions/sidebar-config"

export type AdminActionResult =
  { success: true } | { success: false; message: string }

const VALID_ROLES: UserRole[] = ["seeker", "recruiter", "admin"]

const failure = (message: string): AdminActionResult => ({
  success: false,
  message,
})

/** Fail closed: resolves the signed-in admin, or null for anyone else */
async function requireAdmin() {
  await ensureMongoConnection()

  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session?.user || session.user.role !== "admin") {
    return null
  }

  return { headers: requestHeaders, adminUserId: session.user.id }
}

/** Admin-only: list users through the Better Auth admin plugin. */
export async function getUsers() {
  const admin = await requireAdmin()
  if (!admin) redirect("/unauthorized")

  return auth.api.listUsers({
    query: {
      limit: 100,
      offset: 0,
      sortBy: "createdAt",
      sortDirection: "desc",
    },
    headers: admin.headers,
  })
}

const toFailure = (err: unknown, fallback: string): AdminActionResult => {
  console.error("Admin user action failed:", err)
  return failure(fallback)
}

/** Set a user's role (seeker / recruiter / admin) */
export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<AdminActionResult> {
  const admin = await requireAdmin()
  if (!admin) return failure("Only administrators can change user roles.")
  if (userId === admin.adminUserId)
    return failure("You cannot change your own role.")
  if (!VALID_ROLES.includes(role)) return failure("Invalid role.")

  try {
    await auth.api.setRole({
      body: { userId, role },
      headers: admin.headers,
    })
    return { success: true }
  } catch (err) {
    return toFailure(err, "Could not update the user role. Please try again.")
  }
}

/** Suspend a user (banUser — they can no longer sign in) */
export async function suspendUser(userId: string): Promise<AdminActionResult> {
  const admin = await requireAdmin()
  if (!admin) return failure("Only administrators can suspend users.")
  if (userId === admin.adminUserId)
    return failure("You cannot suspend your own account.")

  try {
    await auth.api.banUser({
      body: { userId, banReason: "Suspended by admin" },
      headers: admin.headers,
    })
    return { success: true }
  } catch (err) {
    return toFailure(err, "Could not suspend the user. Please try again.")
  }
}

/** Reactivate a suspended user */
export async function activateUser(userId: string): Promise<AdminActionResult> {
  const admin = await requireAdmin()
  if (!admin) return failure("Only administrators can activate users.")

  try {
    await auth.api.unbanUser({
      body: { userId },
      headers: admin.headers,
    })
    return { success: true }
  } catch (err) {
    return toFailure(err, "Could not activate the user. Please try again.")
  }
}

/** Permanently delete a user account */
export async function deleteUser(userId: string): Promise<AdminActionResult> {
  const admin = await requireAdmin()
  if (!admin) return failure("Only administrators can delete users.")
  if (userId === admin.adminUserId)
    return failure("You cannot delete your own account.")

  try {
    await auth.api.removeUser({
      body: { userId },
      headers: admin.headers,
    })
    return { success: true }
  } catch (err) {
    return toFailure(err, "Could not delete the user. Please try again.")
  }
}
