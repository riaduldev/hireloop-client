import {
  Briefcase,
  FileText,
  LayoutGrid,
  Bookmark,
  Search,
  Building2,
  Settings,
  Users,
  CreditCard,
  type LucideIcon,
} from "lucide-react"

export type UserRole = "admin" | "recruiter" | "seeker"

export interface NavItem {
  title: string
  url: string
  icon: LucideIcon
}

export const SIDEBAR_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  admin: [
    { title: "Dashboard", url: "/dashboard/admin", icon: LayoutGrid },
    { title: "Users", url: "/dashboard/admin/users", icon: Users },
    { title: "Companies", url: "/dashboard/admin/companies", icon: Building2 },
    { title: "Jobs", url: "/dashboard/admin/jobs", icon: Briefcase },
    { title: "Payments", url: "/dashboard/admin/payments", icon: CreditCard },
    { title: "Settings", url: "/dashboard/admin/settings", icon: Settings },
  ],
  recruiter: [
    { title: "Dashboard", url: "/dashboard/recruiter", icon: LayoutGrid },
    {
      title: "Manage Jobs",
      url: "/dashboard/recruiter/jobs",
      icon: Briefcase,
    },
    {
      title: "Post a Job",
      url: "/dashboard/recruiter/jobs/new",
      icon: FileText,
    },
    {
      title: "Company Profile",
      url: "/dashboard/recruiter/company",
      icon: Building2,
    },
    {
      title: "Settings",
      url: "/dashboard/recruiter/settings",
      icon: Settings,
    },
  ],
  seeker: [
    { title: "Dashboard", url: "/dashboard/seeker", icon: LayoutGrid },
    { title: "Browse Jobs", url: "/browse-jobs", icon: Search },
    {
      title: "Saved Jobs",
      url: "/dashboard/seeker/saved",
      icon: Bookmark,
    },
    {
      title: "Applications",
      url: "/dashboard/seeker/applications",
      icon: FileText,
    },
  ],
}
