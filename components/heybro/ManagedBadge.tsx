"use client";

import { BadgeCheck, Crown } from "lucide-react";
import type { ManagedBadgeVariant } from "@/lib/venue-highlights";
import {
  ELITE_MONTHLY_PRICE,
  VIP_BADGE_ELITE,
  VIP_BADGE_ENTERPRISE,
  VIP_MONTHLY_PRICE,
} from "@/lib/listing-tier";

export function ManagedBadge({
  variant = "pro",
  size = "md",
  showPlan = false,
  enterprise = false,
}: {
  variant?: ManagedBadgeVariant;
  size?: "sm" | "md";
  showPlan?: boolean;
  /** When true, render VIP ($299) chrome. */
  enterprise?: boolean;
}) {
  const isVip = enterprise || variant === "vip";
  return (
    <span
      className={
        isVip
          ? `managed-badge managed-badge-vip managed-badge-${size}`
          : `managed-badge managed-badge-pro managed-badge-${size}`
      }
    >
      {isVip ? (
        <Crown className="h-3 w-3" aria-hidden />
      ) : (
        <BadgeCheck className="h-3 w-3" aria-hidden />
      )}
      {isVip ? VIP_BADGE_ENTERPRISE : VIP_BADGE_ELITE}
      {showPlan ? (
        <em className="managed-badge-plan">
          {isVip ? VIP_MONTHLY_PRICE : ELITE_MONTHLY_PRICE}
        </em>
      ) : null}
    </span>
  );
}
