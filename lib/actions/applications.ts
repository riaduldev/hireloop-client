import { ApplicationData } from "@/types/jobs";



const BASE_URL =process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";


export const getApplications = async(query = ''): Promise<ApplicationData[]> => {
    const res = await fetch(`${BASE_URL}/applications?${query}`)
    return res.json()
}

export async function applyToJob(data: ApplicationData) {
  const res = await fetch(`${BASE_URL}/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    throw new Error("Failed to submit job application")
  }

  return res.json()
}