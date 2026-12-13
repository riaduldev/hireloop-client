import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface MetricCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  className?: string
}

/**
 * Dashboard metric card.
 * Matches the HireLoop dashboard design: icon badge, label, large value.
 */
export default function MetricCard({
  label,
  value,
  icon: Icon,
  className,
}: MetricCardProps) {
  const displayValue =
    typeof value === "number" ? value.toLocaleString() : value

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border border-white/[0.07] bg-[#141418] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.35)] sm:min-h-[166px] sm:p-6",
        className
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-[10px] bg-[#222228] text-[#e5e2e3] sm:size-10">
        <Icon className="size-4 sm:size-5" aria-hidden="true" />
      </span>

      <p className="mt-4 text-xs font-medium text-[#a0a0ab] sm:text-[13px]">
        {label}
      </p>
      <p className="mt-1 text-[22px] leading-tight font-semibold tracking-tight text-[#ededef] sm:text-[26px]">
        {displayValue}
      </p>
    </div>
  )
}
