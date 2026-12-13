"use server"

import { headers } from "next/headers"
import { ObjectId } from "mongodb"

import { auth } from "@/lib/auth"
import { db, ensureMongoConnection } from "@/lib/mongo"

export type OwnRoleResult =
  { success: true } | { success: false; message: string }

const SELF_SERVICE_ROLES = ["seeker", "recruiter"] as const
const ROLE_SELECTION_WINDOW_MS = 15 * 60 * 1000

/** Update the signed-in user's display name through better-auth. */
export async function updateOwnName(name: string): Promise<OwnRoleResult> {
  const trimmedName = name.trim()

  if (!trimmedName) {
    return { success: false, message: "Name cannot be empty." }
  }

  await ensureMongoConnection()

  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session?.user) {
    return { success: false, message: "You must be signed in first." }
  }

  try {
    await auth.api.updateUser({
      body: { name: trimmedName },
      headers: requestHeaders,
    })

    return { success: true }
  } catch (err) {
    console.error("Own name update failed:", err)
    return {
      success: false,
      message: "Could not update your name. Please try again.",
    }
  }
}

/**
 * Set the signed-in user's role once, shortly after signup.
 *
 * The admin plugin owns the `role` field with `input: false`, so better-auth
 * rejects any role sent to sign-up. Chosen role is therefore applied right
 * after the account is created, restricted to the signed-in user and to
 * non-privileged roles. The database update is atomic so later calls cannot
 * change an already-selected role.
 */
export async function updateOwnRole(role: string): Promise<OwnRoleResult> {
  await ensureMongoConnection()

  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return { success: false, message: "You must be signed in first." }
  }

  if (
    !SELF_SERVICE_ROLES.includes(role as (typeof SELF_SERVICE_ROLES)[number])
  ) {
    return { success: false, message: "Invalid role." }
  }

  try {
    const result = await db.collection("user").updateOne(
      {
        _id: new ObjectId(session.user.id),
        role: "seeker",
        roleSelectionCompletedAt: { $exists: false },
        createdAt: { $gte: new Date(Date.now() - ROLE_SELECTION_WINDOW_MS) },
      },
      {
        $set: {
          role,
          roleSelectionCompletedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return {
        success: false,
        message: "Role selection is only available once, shortly after signup.",
      }
    }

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
  await ensureMongoConnection()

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
