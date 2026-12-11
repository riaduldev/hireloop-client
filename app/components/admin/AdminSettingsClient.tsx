"use client"

import { useEffect, useState } from "react"
import { Save, Settings as SettingsIcon } from "lucide-react"
import { toast } from "sonner"

import AdminPageHeader from "@/components/admin/AdminPageHeader"
import { Button } from "@/components/ui/button"

type AdminSettings = {
  siteName: string
  supportEmail: string
  jobPostLimit: number
  applicationLimit: number
  notifySignups: boolean
  notifyJobs: boolean
  notifyPayments: boolean
  maintenanceMode: boolean
}

const STORAGE_KEY = "hireloop-admin-settings"

const DEFAULT_SETTINGS: AdminSettings = {
  siteName: "HireLoop",
  supportEmail: "support@hireloop.com",
  jobPostLimit: 10,
  applicationLimit: 10,
  notifySignups: true,
  notifyJobs: true,
  notifyPayments: true,
  maintenanceMode: false,
}

const TOGGLES: {
  key: keyof Pick<
    AdminSettings,
    "notifySignups" | "notifyJobs" | "notifyPayments" | "maintenanceMode"
  >
  title: string
  description: string
}[] = [
  {
    key: "notifySignups",
    title: "New signup alerts",
    description: "Get notified when a new account is created.",
  },
  {
    key: "notifyJobs",
    title: "New job alerts",
    description: "Get notified when a recruiter posts a job.",
  },
  {
    key: "notifyPayments",
    title: "Payment alerts",
    description: "Get notified after a successful checkout.",
  },
  {
    key: "maintenanceMode",
    title: "Maintenance mode",
    description: "Temporarily pause new signups and job postings.",
  },
]

export default function AdminSettingsClient() {
  const [settings, setSettings] = useState<AdminSettings>(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) })
      }
    } catch (err) {
      console.error("Failed to load saved settings:", err)
    }
  }, [])

  const update = <K extends keyof AdminSettings>(
    key: K,
    value: AdminSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const handleSave = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      setSaved(true)
      toast.success("Settings saved")
    } catch (err) {
      console.error("Failed to save settings:", err)
      toast.error("Could not save settings. Please try again.")
    }
  }

  return (
    <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <AdminPageHeader
          title="Settings"
          description="Configure workspace defaults and notification preferences."
        />

        <div className="space-y-4">
          {/* General */}
          <div className="rounded-xl border border-white/10 bg-[#141418] p-4 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-lg border border-[#5c53fe]/25 bg-[#5c53fe]/15 text-[#a5a0ff]">
                <SettingsIcon className="size-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold">General</h2>
                <p className="text-xs text-neutral-400">
                  Basic platform information and plan limits
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-neutral-400">
                  Site name
                </span>
                <input
                  value={settings.siteName}
                  onChange={(event) => update("siteName", event.target.value)}
                  className="mt-1.5 h-10 w-full rounded-md border border-white/10 bg-[#101015] px-3 text-sm text-white focus:border-[#5c53fe]/60 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-neutral-400">
                  Support email
                </span>
                <input
                  type="email"
                  value={settings.supportEmail}
                  onChange={(event) =>
                    update("supportEmail", event.target.value)
                  }
                  className="mt-1.5 h-10 w-full rounded-md border border-white/10 bg-[#101015] px-3 text-sm text-white focus:border-[#5c53fe]/60 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-neutral-400">
                  Free job posts per recruiter
                </span>
                <input
                  type="number"
                  min={1}
                  value={settings.jobPostLimit}
                  onChange={(event) =>
                    update("jobPostLimit", Number(event.target.value))
                  }
                  className="mt-1.5 h-10 w-full rounded-md border border-white/10 bg-[#101015] px-3 text-sm text-white focus:border-[#5c53fe]/60 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-neutral-400">
                  Applications per seeker
                </span>
                <input
                  type="number"
                  min={1}
                  value={settings.applicationLimit}
                  onChange={(event) =>
                    update("applicationLimit", Number(event.target.value))
                  }
                  className="mt-1.5 h-10 w-full rounded-md border border-white/10 bg-[#101015] px-3 text-sm text-white focus:border-[#5c53fe]/60 focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Preferences */}
          <div className="rounded-xl border border-white/10 bg-[#141418] p-4 sm:p-6">
            <h2 className="text-base font-semibold">Preferences</h2>
            <p className="mt-1 text-xs text-neutral-400">
              Notification and maintenance controls
            </p>

            <div className="mt-5 divide-y divide-white/10">
              {TOGGLES.map((toggle) => (
                <div
                  key={toggle.key}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">
                      {toggle.title}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      {toggle.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings[toggle.key]}
                    aria-label={toggle.title}
                    onClick={() =>
                      update(toggle.key, !settings[toggle.key])
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      settings[toggle.key] ? "bg-[#5c53fe]" : "bg-white/15"
                    }`}
                  >
                    <span
                      className={`absolute top-1 size-4 rounded-full bg-white transition-transform ${
                        settings[toggle.key]
                          ? "translate-x-6"
                          : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-neutral-500">
            {saved
              ? "Changes saved in this browser."
              : "Settings are stored locally in this browser."}
          </p>
          <Button
            onClick={handleSave}
            className="w-full bg-[#5c53fe] text-white hover:bg-[#4b42e8] sm:w-auto"
          >
            <Save className="mr-2 size-4" />
            Save Settings
          </Button>
        </div>
      </div>
    </section>
  )
}
