"use client"

import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { GoogleIcon } from "@/components/icons/google"
import { updateOwnImage, updateOwnRole } from "@/lib/actions/account"
import { signIn, signUp } from "@/lib/auth-client"
import { toast } from "sonner"

export default function SignUpPage() {
  function getRedirectTo() {
    const requestedRedirect =
      new URLSearchParams(window.location.search).get("redirectTo") ?? "/"
    return requestedRedirect.startsWith("/") &&
      !requestedRedirect.startsWith("//")
      ? requestedRedirect
      : "/"
  }

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [role, setRole] = useState<"seeker" | "recruiter">("seeker")
  const [profileImage, setProfileImage] = useState<File | null>(null)
  const [errorMsg, setErrorMsg] = useState("")
  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errorMsg) setErrorMsg("")
  }

  // Upload the selected image to ImgBB immediately; the returned URL is
  // kept in state and saved to the user profile after signup succeeds
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0]

      // Clear previous preview
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }

      if (!file) {
        setProfileImage(null)
        setProfileImageUrl(null)
        setImagePreview(null)
        return
      }

      // Validate image type
      if (!file.type.startsWith("image/")) {
        toast.error("Please select a valid image.")
        setProfileImage(null)
        setProfileImageUrl(null)
        setImagePreview(null)
        e.target.value = ""
        return
      }

      // Validate image size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less than 5MB.")
        setProfileImage(null)
        setProfileImageUrl(null)
        setImagePreview(null)
        e.target.value = ""
        return
      }

      const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY

      if (!apiKey) {
        toast.error("Image upload is not configured.")
        setProfileImage(null)
        setImagePreview(null)
        e.target.value = ""
        return
      }

      setProfileImage(file)
      setProfileImageUrl(null)
      setImagePreview(URL.createObjectURL(file))

      // Prepare image upload
      const formData = new FormData()
      formData.append("image", file)

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      })

      const result = await res.json().catch(() => null)

      if (!res.ok || !result?.success) {
        throw new Error(result?.error?.message || "Image upload failed")
      }

      // Get uploaded image URL
      const imageUrl: string = result.data.display_url ?? result.data.url
      setProfileImageUrl(imageUrl)

      toast.success("Image uploaded successfully!")
    } catch (error) {
      console.error("Image upload error:", error)
      setProfileImageUrl(null)
      toast.error(
        error instanceof Error ? error.message : "Failed to upload image."
      )
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrorMsg("")
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg("Password and confirm password do not match.")
      return
    }
    if (formData.password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.")
      return
    }
    setLoading(true)
    try {
      const redirectTo = getRedirectTo()
      // The admin plugin owns the `role` field with input disabled, so the
      // chosen role cannot be sent here — it is applied right after signup
      const { error: signUpError } = await signUp.email({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        callbackURL: redirectTo,
      })

      if (signUpError) {
        setErrorMsg(
          signUpError.message || "Could not create account. Please try again."
        )
        return
      }

      const roleResult = await updateOwnRole(role)

      if (!roleResult.success) {
        setErrorMsg(roleResult.message)
        return
      }

      if (profileImageUrl) {
        const imageResult = await updateOwnImage(profileImageUrl)

        if (!imageResult.success) {
          setErrorMsg(imageResult.message)
          return
        }
      }

      // Hard navigation so the navbar session (role + image) is refetched
      window.location.href = redirectTo
    } catch {
      setErrorMsg("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    await signIn.social({
      provider: "google",
      callbackURL: getRedirectTo(),
    })
  }

  return (
    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#05050a] px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141418] p-8 shadow-xl">
        <div className="mb-8 text-center">
          <h1 className="font-[family-name:var(--font-manrope)] text-3xl font-bold text-white">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-white/60">
            Join HireLoop and start your journey
          </p>
        </div>

        <Button
          type="button"
          onClick={handleGoogle}
          variant="outline"
          className="mb-6 flex h-11 w-full items-center justify-center gap-3 border-white/10 bg-[#0a0a0f] text-white hover:bg-white/5"
        >
          <GoogleIcon />
          Sign up with Google
        </Button>

        <div className="mb-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-white/40 uppercase">or</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm text-white/80">
              Full name
            </label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
              className="h-11 border-white/10 bg-[#0a0a0f] text-white placeholder:text-white/40 focus-visible:ring-[#5c53fe]/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm text-white/80">
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              className="h-11 border-white/10 bg-[#0a0a0f] text-white placeholder:text-white/40 focus-visible:ring-[#5c53fe]/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="role" className="text-sm text-white/80">
              Role
            </label>
            <Select value={role} onValueChange={(v) => v && setRole(v)}>
              <SelectTrigger className="h-11 w-full border-white/10 bg-[#0a0a0f] text-white">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-[#141418] text-white">
                <SelectItem value="seeker">Seeker</SelectItem>
                <SelectItem value="recruiter">Recruiter</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="profileImage" className="text-sm text-white/80">
              Profile image <span className="text-white/40">(optional)</span>
            </label>
            <Input
              id="profileImage"
              name="profileImage"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="h-11 border-white/10 bg-[#0a0a0f] text-white file:mr-3 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sm file:text-white hover:file:bg-white/15 focus-visible:ring-[#5c53fe]/50"
            />
            {profileImage && (
              <div className="flex items-center gap-2.5">
                {imagePreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt="Profile preview"
                    className="size-11 shrink-0 rounded-lg border border-white/10 object-cover"
                  />
                )}
                <p className="truncate text-xs text-white/50">
                  {profileImage.name}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm text-white/80">
              Password
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
              className="h-11 border-white/10 bg-[#0a0a0f] text-white placeholder:text-white/40 focus-visible:ring-[#5c53fe]/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="text-sm text-white/80">
              Confirm password
            </label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="h-11 border-white/10 bg-[#0a0a0f] text-white placeholder:text-white/40 focus-visible:ring-[#5c53fe]/50"
            />
          </div>

          {errorMsg ? <p className="text-sm text-red-400">{errorMsg}</p> : null}

          <Button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-lg bg-[#5c53fe] text-white hover:bg-[#5c53fe]/90"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-white/60">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-[#5c53fe] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
