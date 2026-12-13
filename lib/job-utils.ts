import type { Job } from "@/types/jobs"

/** Normalize the different list shapes the jobs API can return. */
export const toJobList = (payload: unknown): Job[] => {
  if (Array.isArray(payload)) return payload as Job[]

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>

    for (const key of ["data", "jobs"]) {
      if (Array.isArray(record[key])) return record[key] as Job[]
    }
  }

  return []
}
