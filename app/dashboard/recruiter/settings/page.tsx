"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { updateUser, useSession } from "@/lib/auth-client"

function RecruiterSettingsForm({
  initialName,
  email,
  refetchSession,
}: {
  initialName: string
  email: string
  refetchSession: () => Promise<void>
}) {
  const router = useRouter()
  const [name, setName] = useState(initialName)
  const [loading, setLoading] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (!name.trim()) {
      toast.error("Name cannot be empty.")
      setLoading(false)
      return
    }

    try {
      const trimmedName = name.trim()
      const { error } = await updateUser({
        name: trimmedName,
      })

      if (error) {
        toast.error(error.message || "Could not update your name.")
        return
      }

      setName(trimmedName)
      await refetchSession()
      toast.success("Name updated successfully.")
      router.refresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update your name."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#08080c] to-[#0a0a10] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-8 text-center text-2xl font-bold tracking-tight sm:text-3xl">
          Settings
        </h1>

        <form className="space-y-6" onSubmit={handleSave}>
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-white/80"
            >
              Email
            </label>
            <Input
              id="email"
              value={email}
              disabled
              readOnly
              className="border border-input bg-[#141418] text-white/60"
            />
            <p className="text-xs text-white/40">
              Your email is set at sign-up and cannot be changed here.
            </p>
          </div>

          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium text-white/80"
            >
              Name
              <span className="ml-2 text-white/40">(required)</span>
            </label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="border border-input bg-[#141418] text-white placeholder:text-neutral-500 focus-visible:ring-[#5c53fe]/50"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#5c53fe] py-3 font-medium text-white transition-colors hover:bg-[#5c53fe]/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </div>
    </main>
  )
}

export default function RecruiterSettingsPage() {
  const { data: session, isPending, refetch } = useSession()
  const router = useRouter()
  const user = session?.user

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/sign-in")
    }
  }, [isPending, router, user])

  if (isPending) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#08080c] to-[#0a0a10] px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl animate-pulse">
          <div className="h-9 w-48 rounded-lg bg-white/10" />
          <div className="mt-8 space-y-6">
            <div className="h-4 w-32 rounded bg-white/10" />
            <div className="h-11 w-full rounded-lg bg-white/10" />
          </div>
        </div>
      </main>
    )
  }

  if (!user) {
    return null
  }

  return (
    <RecruiterSettingsForm
      key={user.name ?? ""}
      initialName={user.name ?? ""}
      email={user.email ?? ""}
      refetchSession={refetch}
    />
  )
}
