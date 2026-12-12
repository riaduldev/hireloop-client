"use server"

import { headers } from "next/headers"
import { ObjectId } from "mongodb"

import { auth, db } from "@/lib/auth"

export type OwnRoleResult =
  { success: true } | { success: false; message: string }

const SELF_SERVICE_ROLES = ["seeker", "recruiter"] as const

/**
 * Set the signed-in user's own role during signup (seeker / recruiter only).
 *
 * The admin plugin owns the `role` field with `input: false`, so better-auth
 * rejects any role sent to sign-up. Chosen role is therefore applied right
 * after the account is created, restricted to the signed-in user and to
 * non-privileged roles.
 */
export async function updateOwnRole(role: string): Promise<OwnRoleResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return { success: false, message: "You must be signed in first." }
  }

  if (
    !SELF_SERVICE_ROLES.includes(role as (typeof SELF_SERVICE_ROLES)[number])
  ) {
    return { success: false, message: "Invalid role." }
  }

  if (session.user.role === "admin") {
    return { success: false, message: "Admin accounts cannot change role." }
  }

  try {
    await db
      .collection("user")
      .updateOne({ _id: new ObjectId(session.user.id) }, { $set: { role } })
    return { success: true }
  } catch (err) {
    console.error("Own role update failed:", err)
    return {
      success: false,
      message: "Could not save your role. Please try again.",
    }
  }
}

/** Set the signed-in user's own profile image URL (after an ImgBB upload) */
export async function updateOwnImage(imageUrl: string): Promise<OwnRoleResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return { success: false, message: "You must be signed in first." }
  }

  if (!imageUrl.startsWith("https://")) {
    return { success: false, message: "Invalid image URL." }
  }

  try {
    await db
      .collection("user")
      .updateOne(
        { _id: new ObjectId(session.user.id) },
        { $set: { image: imageUrl } }
      )
    return { success: true }
  } catch (err) {
    console.error("Own image update failed:", err)
    return {
      success: false,
      message: "Could not save your profile image. Please try again.",
    }
  }
}
