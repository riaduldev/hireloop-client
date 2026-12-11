import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type StatTone = "violet" | "emerald" | "blue" | "amber"

const TONE_CLASSES: Record<StatTone, string> = {
  violet: "bg-[#5c53fe]/15 text-[#a5a0ff] border-[#5c53fe]/25",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/25",
  amber: "bg-amber-500/10 text-amber-400 border-amber-500/25",
}

type HintTone = "neutral" | "green" | "red" | "amber"

const HINT_TONE_CLASSES: Record<HintTone, string> = {
  neutral: "text-neutral-500",
  green: "text-emerald-400",
  red: "text-red-400",
  amber: "text-amber-400",
}

interface StatCardProps {
  label: string
  value: number | string
  icon?: LucideIcon
  hint?: string
  hintTone?: HintTone
  tone?: StatTone
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  hintTone = "neutral",
  tone = "violet",
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#141418] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-neutral-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {value.toLocaleString()}
          </p>
        </div>

        {Icon && (
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg border sm:size-10",
              TONE_CLASSES[tone]
            )}
          >
            <Icon className="size-4 sm:size-5" />
          </div>
        )}
      </div>

      {hint && (
        <p className={cn("mt-2 text-[11px]", HINT_TONE_CLASSES[hintTone])}>
          {hint}
        </p>
      )}
    </div>
  )
}
