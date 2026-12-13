import type { Document } from "mongodb"

import { db, ensureMongoConnection } from "@/lib/mongo"
import type { Job } from "@/types/jobs"

export type SavedJobRecord = Document & {
  userId: string
  jobId: string
  job: Job
  createdAt: Date
}

export const savedJobsCollection = db.collection<SavedJobRecord>("savedJobs")

let indexPromise: Promise<string> | undefined

export function ensureSavedJobsIndex() {
  if (!indexPromise) {
    indexPromise = ensureMongoConnection()
      .then(() =>
        savedJobsCollection.createIndex(
          { userId: 1, jobId: 1 },
          { unique: true }
        )
      )
      .catch((error: unknown) => {
        indexPromise = undefined
        throw error
      })
  }

  return indexPromise
}
