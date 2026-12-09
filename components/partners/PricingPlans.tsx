"use client";

import { ArrowRight, Check, Crown, Sparkles } from "lucide-react";
import { buildWhatsAppHref } from "@/lib/booking-links";

interface Plan {
  id: "elite" | "vip";
  name: string;
  price: number;
  period: string;
  badge?: string;
  description: string;
  highlight: boolean;
  features: string[];
  ctaText: string;
}

const PLANS: Plan[] = [
  {
    id: "elite",
    name: "ELITE",
    price: 199,
    period: "/ month",
    description:
      "Essential visibility and instant customer inquiry setup for growing venues.",
    highlight: false,
    features: [
      "7-Day Free Trial (Pay only if satisfied)",
      "Dedicated Mobile Landing Page (Menu, Location, Rules)",
      "One-Click Direct Contact Button (SMS / WhatsApp / Call)",
      "Priority Listing in Local Area Category",
      "Live Click & Inquiry Counter",
      "1x Free Info/Photo Update per Month",
    ],
    ctaText: "Start 7-Day Free ELITE Trial",
  },
  {
    id: "vip",
    name: "VIP",
    price: 299,
    period: "/ month",
    badge: "MOST POPULAR · TOP EXPOSURE",
    description:
      "Maximum top-of-page exposure to capture peak traffic and direct bookings.",
    highlight: true,
    features: [
      "7-Day Free Trial (Zero upfront risk)",
      "Pinned #1–#3 Top VIP Slot on Main & Suburb Pages",
      "Premium VIP Badge & Highlighted Gold Border",
      "Custom Multi-Language Landing Page (EN / ZH / KO)",
      "Direct Instant Call & Messenger Routing",
      "Unlimited Priority Photo & Info Updates",
    ],
    ctaText: "Claim 7-Day Free VIP Slot",
  },
];

export function PricingPlans() {
  const handleSelectPlan = (plan: Plan) => {
    const href = buildWhatsAppHref(
      null,
      `Hi HeyBro, I'd like to start the 7-day free trial for the ${plan.name} ($${plan.price}) plan.`,
    );
    window.open(href, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      id="pricing"
      className="pricing-plans py-16 px-4 bg-neutral-950 text-white"
      aria-labelledby="pricing-heading"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <span className="mb-3 inline-block rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
            Simple & Transparent Plans
          </span>
          <h2
            id="pricing-heading"
            className="text-3xl font-bold tracking-tight md:text-4xl"
          >
            Choose Your Exposure Level
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-neutral-400 md:text-base">
            Try it free for 7 days first. See real clicks and inquiries before
            you pay a single dollar.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-2xl p-8 transition-all ${
                plan.highlight
                  ? "border-2 border-amber-400 bg-gradient-to-b from-amber-500/15 via-neutral-900 to-neutral-900 shadow-2xl shadow-amber-500/10"
                  : "border border-neutral-800 bg-neutral-900/80 hover:border-neutral-700"
              }`}
            >
              {plan.badge ? (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-4 py-1 text-xs font-extrabold tracking-wide text-neutral-950">
                  {plan.badge}
                </div>
              ) : null}

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {plan.highlight ? (
                      <Crown className="h-6 w-6 text-amber-400" aria-hidden />
                    ) : (
                      <Sparkles
                        className="h-6 w-6 text-neutral-300"
                        aria-hidden
                      />
                    )}
                    <h3 className="text-2xl font-bold tracking-wide">
                      {plan.name}
                    </h3>
                  </div>
                </div>

                <p className="min-h-10 text-sm text-neutral-400">
                  {plan.description}
                </p>

                <div className="my-6 flex items-baseline gap-1 border-b border-neutral-800 pb-6">
                  <span className="text-4xl font-extrabold text-white md:text-5xl">
                    ${plan.price}
                  </span>
                  <span className="text-sm font-medium text-neutral-400">
                    AUD {plan.period}
                  </span>
                </div>

                <ul className="mb-8 space-y-3.5">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-neutral-200"
                    >
                      <Check
                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                          plan.highlight ? "text-amber-400" : "text-emerald-400"
                        }`}
                        aria-hidden
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan(plan)}
                className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition-all ${
                  plan.highlight
                    ? "bg-amber-400 text-neutral-950 shadow-lg shadow-amber-400/20 hover:bg-amber-300"
                    : "bg-white text-neutral-950 hover:bg-neutral-200"
                }`}
              >
                <span>{plan.ctaText}</span>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
