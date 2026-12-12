"use server"

import type { ApplicationStatus } from "@/types/jobs"

import { updateApplicationStatus as patchApplicationStatus } from "../api/applications"

export const updateApplicationsStatus = async (
  id: string,
  data: { status: ApplicationStatus }
) => {
  return patchApplicationStatus(id, data.status)
}
