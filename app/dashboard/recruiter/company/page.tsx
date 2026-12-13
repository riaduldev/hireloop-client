"use client"

import { useState } from "react"
import {
  Building2,
  Mail,
  MapPin,
  Globe,
  Save,
  Check,
  RotateCcw,
} from "lucide-react"
import { toast } from "sonner"

const benefitsList = [
  "Remote Work",
  "Flexible Hours",
  "Paid Vacation",
  "Health Insurance",
  "Performance Bonus",
  "Team Events",
]

interface CompanyInfo {
  name: string
  industry: string
  size: string
  website: string
  about: string
  email: string
  location: string
  benefits: string[]
}

const initialCompanyData: CompanyInfo = {
  name: "Tech Solutions Ltd.",
  industry: "Information Technology",
  size: "11-50 employees",
  website: "https://example.com",
  about:
    "We build modern web and mobile products with a remote-friendly team.",
  email: "hello@company.com",
  location: "Dhaka, Bangladesh",
  benefits: ["Remote Work", "Paid Vacation"],
}

const CompanyPage = () => {
  const [form, setForm] = useState<CompanyInfo>(initialCompanyData)
  const [savedSnapshot, setSavedSnapshot] =
    useState<CompanyInfo>(initialCompanyData)

  const toggleBenefit = (benefit: string) => {
    setForm((prev) => ({
      ...prev,
      benefits: prev.benefits.includes(benefit)
        ? prev.benefits.filter((item) => item !== benefit)
        : [...prev.benefits, benefit],
    }))
  }

  const handleSave = () => {
    setSavedSnapshot(form)
    toast.success("Company profile updated (local preview)")
  }

  const handleReset = () => {
    setForm(savedSnapshot)
    toast.info("Changes reverted")
  }

  return (
    <main className="min-h-screen bg-[#08080c] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Company Profile
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              Basic company details for your recruiter workspace.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-neutral-300 transition hover:bg-white/10 hover:text-white"
            >
              <RotateCcw size={15} />
              Reset
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-2 rounded-xl bg-[#5c53fe] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4940e8]"
            >
              <Save size={16} />
              Save
            </button>
          </div>
        </div>

        {/* Basic Info */}
        <section className="rounded-2xl border border-white/10 bg-[#101015] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <Building2 size={18} className="text-[#938dff]" />
            <h2 className="font-semibold">Basic Information</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                Company Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#08080c] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#5c53fe]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                Industry
              </label>
              <input
                type="text"
                value={form.industry}
                onChange={(e) =>
                  setForm({ ...form, industry: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-[#08080c] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#5c53fe]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                Company Size
              </label>
              <select
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#08080c] px-3.5 py-2.5 text-sm text-neutral-200 outline-none focus:border-[#5c53fe]"
              >
                <option value="1-10 employees">1-10 employees</option>
                <option value="11-50 employees">11-50 employees</option>
                <option value="51-200 employees">51-200 employees</option>
                <option value="200+ employees">200+ employees</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                Website
              </label>
              <div className="relative">
                <Globe
                  size={15}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500"
                />
                <input
                  type="text"
                  value={form.website}
                  onChange={(e) =>
                    setForm({ ...form, website: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#08080c] py-2.5 pr-3.5 pl-9 text-sm text-white outline-none focus:border-[#5c53fe]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                Contact Email
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500"
                />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#08080c] py-2.5 pr-3.5 pl-9 text-sm text-white outline-none focus:border-[#5c53fe]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                Location
              </label>
              <div className="relative">
                <MapPin
                  size={15}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500"
                />
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#08080c] py-2.5 pr-3.5 pl-9 text-sm text-white outline-none focus:border-[#5c53fe]"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                About Company
              </label>
              <textarea
                rows={3}
                value={form.about}
                onChange={(e) => setForm({ ...form, about: e.target.value })}
                className="w-full resize-none rounded-xl border border-white/10 bg-[#08080c] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#5c53fe]"
              />
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="rounded-2xl border border-white/10 bg-[#101015] p-5 sm:p-6">
          <h2 className="mb-4 font-semibold">Benefits</h2>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {benefitsList.map((benefit) => {
              const active = form.benefits.includes(benefit)
              return (
                <button
                  key={benefit}
                  type="button"
                  onClick={() => toggleBenefit(benefit)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                    active
                      ? "border-[#5c53fe]/50 bg-[#5c53fe]/10 text-white"
                      : "border-white/10 bg-[#08080c] text-neutral-400 hover:border-white/20"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border ${
                      active
                        ? "border-[#5c53fe] bg-[#5c53fe]"
                        : "border-white/20"
                    }`}
                  >
                    {active && <Check size={12} />}
                  </span>
                  {benefit}
                </button>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}

export default CompanyPage