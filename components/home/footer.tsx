
import Link from "next/link"
import { Globe } from "lucide-react"
import Image from "next/image"

const PRODUCT_LINKS = [
  { label: "Job discovery", href: "/browse-jobs" },
  { label: "Worker AI", href: "/worker-ai" },
  { label: "Companies", href: "/companies" },
  { label: "Salary data", href: "/salary-insights" },
]

const NAVIGATION_LINKS = [
  { label: "Help center", href: "/help" },
  { label: "Career library", href: "/career-library" },
  { label: "Contact", href: "/contact" },
]

const RESOURCE_LINKS = [
  { label: "Brand Guideline", href: "/brand" },
  { label: "Newsroom", href: "/newsroom" },
]

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#000000] text-white">
      {/* Top Curved Dome CTA Section */}
      <div className="relative mx-auto max-w-[1380px] px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <div className="relative overflow-hidden pt-24 pb-24 sm:pt-32 sm:pb-32 lg:pt-36 lg:pb-36">
          {/* Curved Dome Background with /images/cta-bg.png */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 h-[460px] w-[155%] -translate-x-1/2 overflow-hidden rounded-t-[50%] sm:h-[560px] sm:w-[130%] lg:h-[640px] lg:w-[108%]"
          >
            {/* Background Image */}
            <Image
              src="/images/cta-bg.png"
              alt=""
              fill
              sizes="(max-width: 640px) 155vw, (max-width: 1024px) 130vw, 108vw"
              className="object-cover object-top"
              priority={false}
            />

            {/* Top Indigo Spotlight & Edge Vignette to Match Reference */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(65% 55% at 50% 6%, rgba(110, 102, 255, 0.28) 0%, rgba(15, 12, 48, 0.25) 55%, rgba(0, 0, 0, 0.85) 100%)",
              }}
            />

            {/* Smooth Bottom Fade into Pure Black */}
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#000000] via-[#000000]/75 to-transparent sm:h-48" />
          </div>

          {/* CTA Content */}
          <div className="relative z-10 mx-auto max-w-2xl px-2 text-center">
            <h2 className="text-3xl leading-[1.14] font-semibold tracking-[-0.02em] text-white sm:text-5xl">
              Your next role is
              <br />
              already looking for you
            </h2>

            <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-neutral-300/80 sm:max-w-lg sm:text-[15px]">
              Build a profile in three minutes. The matches start arriving
              tomorrow morning.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-10 w-full items-center justify-center rounded-md bg-white px-5 text-xs font-semibold text-[#09090d] shadow-sm transition-colors hover:bg-neutral-200 sm:h-11 sm:w-auto sm:px-6 sm:text-sm"
              >
                Create a free account
              </Link>

              <Link
                href="/pricing"
                className="inline-flex h-10 w-full items-center justify-center rounded-md border border-white/10 bg-[#111116]/90 px-5 text-xs font-medium text-neutral-200 transition-colors hover:border-white/25 hover:bg-[#191922] hover:text-white sm:h-11 sm:w-auto sm:px-6 sm:text-sm"
              >
                View pricing
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Navigation & Brand */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Brand Column */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center text-2xl font-extrabold tracking-tight"
            >
              <span className="text-[#1d7bf5]">hire</span>
              <span className="text-[#f57c1f]">loop</span>
            </Link>

            <p className="mt-4 max-w-[260px] text-xs leading-relaxed text-neutral-400 sm:text-sm">
              The AI-native career platform. Built for people who take their
              work seriously.
            </p>
          </div>

          {/* Right Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:justify-items-end">
            {/* Product */}
            <div>
              <h3 className="text-sm font-semibold text-[#6f68ff]">Product</h3>
              <ul className="mt-4 space-y-3 text-xs text-neutral-400 sm:text-sm">
                {PRODUCT_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Navigations */}
            <div>
              <h3 className="text-sm font-semibold text-[#6f68ff]">
                Navigations
              </h3>
              <ul className="mt-4 space-y-3 text-xs text-neutral-400 sm:text-sm">
                {NAVIGATION_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h3 className="text-sm font-semibold text-[#6f68ff]">
                Resources
              </h3>
              <ul className="mt-4 space-y-3 text-xs text-neutral-400 sm:text-sm">
                {RESOURCE_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Social & Copyright Row */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center">
          {/* Social Icons */}
          <div className="flex items-center gap-2.5">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-8 w-8 items-center justify-center rounded-md bg-[#141418] text-xs font-bold text-neutral-400 transition-colors hover:bg-[#1f1f27] hover:text-white"
            >
              f
            </a>

            <a
              href="https://hireloop.ai"
              target="_blank"
              rel="noreferrer"
              aria-label="Community"
              className="flex h-8 w-8 items-center justify-center rounded-md bg-[#5c53fe] text-white transition-colors hover:bg-[#4d44eb]"
            >
              <Globe className="h-4 w-4" />
            </a>

            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="flex h-8 w-8 items-center justify-center rounded-md bg-[#141418] text-xs font-bold text-neutral-400 transition-colors hover:bg-[#1f1f27] hover:text-white"
            >
              in
            </a>
          </div>

          {/* Copyright & Legal Links */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-500">
            <span>Copyright 2026 — HireLoop</span>
            <div className="flex items-center gap-2 text-neutral-400">
              <Link
                href="/terms"
                className="transition-colors hover:text-white"
              >
                Terms &amp; Policy
              </Link>
              <span className="text-neutral-600">·</span>
              <Link
                href="/privacy"
                className="transition-colors hover:text-white"
              >
                Privacy Guideline
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
