"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"

type CopyButtonProps = {
  value: string
  label?: string
  className?: string
}

const CopyButton = ({
  value,
  label = "value",
  className = "",
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast(`Copied ${label}`)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast("Failed to copy")
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      title={`Copy ${label}`}
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#08080c] text-neutral-400 transition-colors hover:border-white/20 hover:text-white ${className}`}
    >
      {copied ? (
        <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
      ) : (
        <Copy className="h-3 w-3" aria-hidden="true" />
      )}
    </button>
  )
}

export { CopyButton }
