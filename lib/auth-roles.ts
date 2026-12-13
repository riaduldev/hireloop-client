import { adminAc, userAc } from "better-auth/plugins/admin/access"

export const authRoles = {
  seeker: userAc,
  recruiter: userAc,
  admin: adminAc,
}
