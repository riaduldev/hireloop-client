"use client"

import { Search } from "lucide-react"

interface AdminSearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export default function AdminSearchInput({
  value,
  onChange,
  placeholder = "Search...",
}: AdminSearchInputProps) {
  return (
    <div className="relative w-full sm:w-64">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />

      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-md border border-white/10 bg-[#101015] pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-[#5c53fe]/60 focus:outline-none"
      />
    </div>
  )
}
