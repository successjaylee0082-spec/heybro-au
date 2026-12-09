/**
 * Commercial ad plans — ELITE ($199) / VIP ($299).
 * Unpaid directory rows remain `free`.
 */

import type { Venue } from "@/types";
import type { VenueListingTier } from "@/lib/venue-highlights";

/** Paid marketing plan ids used by Partners CTAs / lead forms. */
export type AdPlanId = "elite" | "vip";

export const ELITE_MONTHLY_AUD = 199;
export const VIP_MONTHLY_AUD = 299;

export const ELITE_MONTHLY_PRICE = `$${ELITE_MONTHLY_AUD}/mo`;
export const VIP_MONTHLY_PRICE = `$${VIP_MONTHLY_AUD}/mo`;

/** @deprecated Use ELITE_MONTHLY_PRICE */
export const BASIC_MONTHLY_PRICE = ELITE_MONTHLY_PRICE;
/** @deprecated Use VIP_MONTHLY_PRICE */
export const ENTERPRISE_MONTHLY_PRICE = VIP_MONTHLY_PRICE;

export const ELITE_UPGRADE_LABEL = "ELITE";
export const VIP_UPGRADE_LABEL = "VIP";

/** @deprecated */
export const BASIC_UPGRADE_LABEL = ELITE_UPGRADE_LABEL;
/** @deprecated */
export const ENTERPRISE_UPGRADE_LABEL = VIP_UPGRADE_LABEL;

export const VIP_BADGE_ELITE = "ELITE";
export const VIP_BADGE_MANAGED = "ELITE";
export const VIP_BADGE_ENTERPRISE = "VIP";

export type AdPlan = {
  id: AdPlanId;
  name: string;
  priceAud: number;
  priceLabel: string;
  period: string;
  badge?: string;
  description: string;
  highlight: boolean;
  features: string[];
  ctaText: string;
};

export const AD_PLANS: AdPlan[] = [
  {
    id: "elite",
    name: "ELITE",
    priceAud: ELITE_MONTHLY_AUD,
    priceLabel: ELITE_MONTHLY_PRICE,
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
    priceAud: VIP_MONTHLY_AUD,
    priceLabel: VIP_MONTHLY_PRICE,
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

export function getAdPlan(id: AdPlanId): AdPlan {
  return AD_PLANS.find((plan) => plan.id === id) || AD_PLANS[0];
}

export const LISTING_TIER_PRICES: Record<VenueListingTier, string> = {
  free: ELITE_MONTHLY_PRICE,
  elite: ELITE_MONTHLY_PRICE,
  vip: VIP_MONTHLY_PRICE,
  // Legacy aliases kept for older JSON until migrated
  managed: ELITE_MONTHLY_PRICE,
  enterprise: VIP_MONTHLY_PRICE,
};

export function monthlyPriceForTier(tier: VenueListingTier): string {
  return LISTING_TIER_PRICES[tier] || ELITE_MONTHLY_PRICE;
}

/** Normalize legacy DB/JSON tiers into the current free | elite | vip set. */
export function normalizeListingTier(
  tier: string | null | undefined,
): VenueListingTier {
  if (tier === "vip" || tier === "enterprise") return "vip";
  if (tier === "elite" || tier === "managed") return "elite";
  if (tier === "free") return "free";
  return "free";
}

export function resolveVenueListingTier(
  venue: Pick<Venue, "isManaged" | "managedBadge" | "customHighlights">,
): VenueListingTier {
  const explicit = venue.customHighlights?.tier;
  if (
    explicit === "free" ||
    explicit === "elite" ||
    explicit === "vip" ||
    explicit === "managed" ||
    explicit === "enterprise"
  ) {
    return normalizeListingTier(explicit);
  }
  if (!venue.isManaged) return "free";
  if (
    venue.managedBadge === "vip" ||
    venue.customHighlights?.managedBadge === "vip"
  ) {
    return "vip";
  }
  return "elite";
}

/** Paid tiers that unlock direct messaging CTAs. */
export function isVipListing(
  venue: Pick<Venue, "isManaged" | "managedBadge" | "customHighlights">,
): boolean {
  const tier = resolveVenueListingTier(venue);
  return tier === "elite" || tier === "vip";
}

export function isFreeListing(
  venue: Pick<Venue, "isManaged" | "managedBadge" | "customHighlights">,
): boolean {
  return !isVipListing(venue);
}

/** Top commercial plan (VIP $299). */
export function isEnterpriseListing(
  venue: Pick<Venue, "isManaged" | "managedBadge" | "customHighlights">,
): boolean {
  return resolveVenueListingTier(venue) === "vip";
}

export function isEliteListing(
  venue: Pick<Venue, "isManaged" | "managedBadge" | "customHighlights">,
): boolean {
  return resolveVenueListingTier(venue) === "elite";
}

/** Sort key: VIP → ELITE → Free. */
export function listingTierSortRank(
  venue: Pick<Venue, "isManaged" | "managedBadge" | "customHighlights">,
): number {
  const tier = resolveVenueListingTier(venue);
  if (tier === "vip") return 0;
  if (tier === "elite") return 1;
  return 2;
}

export function vipBadgeLabel(
  variant?: "pro" | "vip" | "enterprise" | "elite" | null,
): string {
  if (variant === "vip" || variant === "enterprise") return VIP_BADGE_ENTERPRISE;
  return VIP_BADGE_ELITE;
}

export function planLabelForTier(tier: VenueListingTier): string {
  const normalized = normalizeListingTier(tier);
  if (normalized === "vip") return `VIP · ${VIP_MONTHLY_PRICE}`;
  if (normalized === "elite") return `ELITE · ${ELITE_MONTHLY_PRICE}`;
  return `ELITE · ${ELITE_MONTHLY_PRICE}`;
}

export function adPlanIdFromListingTier(tier: VenueListingTier): AdPlanId {
  return normalizeListingTier(tier) === "vip" ? "vip" : "elite";
}
