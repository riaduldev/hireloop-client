import type { ReactNode } from "react"

interface AdminPageHeaderProps {
  title: string
  description: string
  action?: ReactNode
}

export default function AdminPageHeader({
  title,
  description,
  action,
}: AdminPageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-neutral-400">{description}</p>
      </div>

      {action}
    </div>
  )
}
