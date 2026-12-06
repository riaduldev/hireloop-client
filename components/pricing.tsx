"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Crown, BarChart3, Zap, ArrowRight } from "lucide-react"

const pricingPlans = [
  {
    name: "Starter",
    icon: Crown,
    priceMonthly: 0,
    priceYearly: 0,
    description: "Start building your insights hub:",
    features: [
      "Daily AI match brief (top 5)",
      "Verified salary bands",
      "Company insight dashboards",
      "1-click apply, unlimited",
    ],
    highlighted: false,
    buttonText: "Choose This Plan",
  },
  {
    name: "Growth",
    icon: BarChart3,
    priceMonthly: 17,
    priceYearly: 12,
    description: "Start building your insights hub:",
    features: [
      "Daily AI match brief (top 5)",
      "Verified salary bands",
      "Company insight dashboards",
      "1-click apply, unlimited",
    ],
    highlighted: true,
    buttonText: "Choose This Plan",
  },
  {
    name: "Premium",
    icon: Zap,
    priceMonthly: 99,
    priceYearly: 74,
    description: "Start building your insights hub:",
    features: [
      "Everything in Pro",
      "Multi-profile career portfolios",
      "Shared talent rooms",
      "Recruiter view (read-only)",
    ],
    highlighted: false,
    buttonText: "Choose This Plan",
  },
]

export default function PricingSection() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "monthly"
  )

  return (
    <section className="flex min-h-screen flex-col items-center justify-center bg-[#050505] px-4 py-20 font-sans text-white">
      {/* Header Area */}
      <div className="mb-12 flex flex-col items-center text-center">
        {/* Top Label */}
        <div className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgb(30,64,175)]"></span>
          PRICING
          <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgb(30,64,175)]"></span>
        </div>

        {/* Main Title */}
        <h1 className="mb-8 text-4xl font-semibold tracking-tight md:text-5xl">
          Pay for the leverage, not the listings
        </h1>

        {/* Billing Toggle */}
        <div className="inline-flex items-center rounded-full border border-zinc-800 bg-[#121212] p-1">
          <Button
            variant="ghost"
            onClick={() => setBillingCycle("monthly")}
            className={`rounded-full px-6 transition-all ${
              billingCycle === "monthly"
                ? "bg-white text-black hover:bg-zinc-200 hover:text-black"
                : "text-zinc-400 hover:text-zinc-300"
            } `}
          >
            Monthly
          </Button>
          <Button
            variant="ghost"
            onClick={() => setBillingCycle("yearly")}
            className={`flex items-center gap-2 rounded-full px-6 transition-all ${
              billingCycle === "yearly"
                ? "bg-white text-black hover:bg-zinc-200 hover:text-black"
                : "text-zinc-400 hover:text-zinc-300"
            } `}
          >
            Yearly
            <Badge className="rounded-full border-none bg-gradient-to-r from-pink-500 to-purple-600 px-2 py-0.5 text-[10px] text-white">
              Save 25%
            </Badge>
          </Button>
        </div>
      </div>

      {/* Cards Container */}
      <div className="grid w-full max-w-6xl grid-cols-1 gap-6 md:grid-cols-3">
        {pricingPlans.map((plan) => {
          const Icon = plan.icon
          const price =
            billingCycle === "monthly" ? plan.priceMonthly : plan.priceYearly

          return (
            <Card
              key={plan.name}
              className={`flex flex-col justify-between rounded-2xl border-zinc-800 bg-zinc-950 transition-transform duration-300 hover:-translate-y-1 ${
                plan.highlighted
                  ? "border-zinc-700 bg-zinc-900 shadow-xl shadow-zinc-500/50"
                  : ""
              } `}
            >
              <CardHeader className="p-6 pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 font-medium text-zinc-300">
                    <Icon className="h-5 w-5" />
                    {plan.name}
                  </div>
                  <div className="text-right">
                    <span className="text-4xl font-semibold tracking-tighter">
                      {price}
                    </span>
                    <span className="ml-1 text-xs font-normal text-zinc-500">
                      /month
                    </span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-grow p-6 pt-4">
                <p className="mb-6 text-sm text-zinc-400">{plan.description}</p>
                <ul className="space-y-4">
                  {plan.features.map((feature, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-sm text-zinc-300"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="p-6 pt-0">
                <Button
                  className={`w-full justify-between rounded-lg py-6 text-sm font-medium transition-colors ${
                    plan.highlighted
                      ? "bg-white text-black hover:bg-zinc-200"
                      : "border border-zinc-800 bg-zinc-950 text-white hover:bg-zinc-800"
                  } `}
                >
                  {plan.buttonText}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
