"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { useSession } from "@/lib/auth-client"
import { getToken, authFetch } from "@/lib/core/server"
import { API_BASE_URL } from "@/lib/api-config"

const LANGUAGE_KEY = "hireloop-language"

export default function RecruiterSettingsPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const user = session?.user

  // State initialized from session on mount
  const [name, setName] = useState(user?.name || "")
  const [language, setLanguage] = useState(() => {
    // Read from localStorage as initializer; this avoids setState-in-effect
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY)
      return saved === "bengali" || saved === "english" ? saved : "english"
    } catch {
      return "english"
    }
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Persist language preference when user selects a new value
  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_KEY, language)
    } catch {
      // localStorage unavailable (SSR)
    }
  }, [language])

  

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (!name?.trim()) {
      setError("Name cannot be empty.")
      setLoading(false)
      return
    }

    try {
      const token = await getToken()
      if (!token) {
        router.push("/sign-in")
        return
      }

      const res = await authFetch(`${API_BASE_URL}/users/${user?.id}`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim() }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message || "Failed to save profile")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile")
    } finally {
      setLoading(false)
    }
  }

  if (isPending) {
    return (
      <main
        className="min-h-screen bg-gradient-to-b from-[#08080c] to-[#0a0a10] px-4 py-8 text-white sm:px-6 lg:px-8"
      >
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
    router.push("/sign-in")
    return null
  }

  return (
    <main
      className="min-h-screen bg-gradient-to-b from-[#08080c] to-[#0a0a10] px-4 py-8 text-white sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl mb-8 text-center">
          Settings
        </h1>

        {error && (
          <div
            role="status"
            className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 mb-6 text-sm text-red-300 mx-auto max-w-2xl text-center"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Account info (read-only) */}
          <div className="space-y-3">
            <label htmlFor="email" className="block text-sm font-medium text-white/80 mb-1">
              Email
            </label>
            <Input
              id="email"
              value={user?.email || ""}
              disabled
              readOnly
              className="bg-[#141418] border border-input text-white/60"
            />
            <p className="text-xs text-white/40">
              Your email is set at sign-up and cannot be changed here.
            </p>
          </div>

          {/* Name (editable) */}
          <div className="space-y-3">
            <label htmlFor="name" className="block text-sm font-medium text-white/80 mb-1">
              Name
              <span className="text-white/40 ml-2">(required)</span>
            </label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="bg-[#141418] border border-input text-white placeholder:text-neutral-500 focus-visible:ring-[#5c53fe]/50"
            />
          </div>

          {/* Language preference */}
          <div className="space-y-3">
            <label htmlFor="language" className="block text-sm font-medium text-white/80 mb-1">
              Language
            </label>
            <Select value={language} onValueChange={(v) => setLanguage(v ?? "english")}>
              <SelectTrigger className="h-11 w-full border-white/10 bg-[#0f0f15] text-white focus:ring-[#5c53fe]/50">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-[#141418] text-white">
                <SelectItem value="english">English</SelectItem>
                <SelectItem value="bengali">Bengali</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#5c53fe] text-white font-medium py-3 rounded-md transition-colors hover:bg-[#5c53fe]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-ring/50"
          >
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </div>
    </main>
  )
}