/** Shared display formatters used across dashboard tables. */

export const formatDate = (date?: string | Date | null) => {
  if (!date) return "N/A"

  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return "N/A"

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export const getInitials = (name?: string) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "?"
