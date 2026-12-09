export type Locale = "en" | "zh";

export type CityId =
  | "sydney"
  | "melbourne"
  | "brisbane"
  | "perth"
  | "gold-coast"
  | "adelaide";

export type CategoryId =
  | "brothels"
  | "escorts-massage"
  | "strip-clubs"
  | "adult-retail"
  | "nightlife-events";

export type VenuePriceRow = {
  label: string;
  duration: string;
  price: string;
};

/** Verified companion / lineup entry for directory venue profiles. */
export type VenueLady = {
  id: string;
  name: string;
  status: "Available Now" | "In Shift" | "Off Shift";
  image: string;
  /** Strict AU compliance band: 19–25 only. */
  age?: number;
  heightCm?: number;
  cup?: string;
  ethnicity?: string;
  styles?: string[];
};

/** Queryable listing badge status for rapid Melbourne onboarding updates. */
export type VenueBadgeStatus =
  | "verified_elite"
  | "managed_vip"
  | "enterprise"
  | "basic";

/** Direct messaging handles used by Call / WhatsApp / WeChat CTAs. */
export type VenueMessagingHandles = {
  phone?: string | null;
  whatsapp?: string | null;
  wechat?: string | null;
  telegram?: string | null;
};

export interface Venue {
  id: string;
  name: string;
  nameZh?: string;
  city: CityId;
  suburb: string;
  suburbZh?: string;
  category: CategoryId;
  description: string;
  descriptionZh?: string;
  image: string;
  tags: string[];
  tagsZh?: string[];
  /** Official English companion names for tonight's lineup. */
  ladies?: VenueLady[];
  phone?: string;
  address: string;
  lat?: number;
  lng?: number;
  /** True when venue sits inside the city CBD core. */
  isCbd?: boolean;
  /** Straight-line km from the city CBD benchmark. */
  distanceFromCbdKm?: number | null;
  /** Display badge e.g. "Surry Hills • 1.2km from CBD". */
  distanceBadge?: string;
  /**
   * Shared AUD course ladder — hero banner + Rates cards must both use this.
   */
  pricing?: VenuePriceRow[];
  /** Derived from `pricing` via formatPricingRateLine — never hand-authored. */
  rateLine?: string;
  /** Operational profile mirror (payments / amenities / synced pricing). */
  profile?: {
    tierLabel?: string;
    pricing?: VenuePriceRow[];
    payments?: string[];
    amenities?: string[];
    services?: string[];
    rateLine?: string;
  };
  verified?: boolean;
  fictional: boolean;
  hours?: string;
  website?: string;
  isManaged?: boolean;
  managedBadge?: "pro" | "vip";
  /**
   * Day 6 — queryable badge status (`verified_elite` / `managed_vip` / …).
   * Derived from tier fields; safe to filter and update without rewriting catalogs.
   */
  badgeStatus?: VenueBadgeStatus;
  /** Count of companions currently Available Now / active on roster. */
  activeRosterCount?: number;
  /** Direct messaging handles for conversion CTAs. */
  messaging?: VenueMessagingHandles;
  customHighlights?: {
    badges?: Array<{
      kind: "price" | "event" | "service" | "promo" | "custom";
      label: string;
      value?: string;
      tone?: "emerald" | "rose" | "amber" | "violet";
    }>;
    promo?: {
      title: string;
      body?: string;
      ctaLabel?: string;
      ctaHref?: string;
    } | null;
    hook?: {
      title: string;
      subtitle?: string;
    } | null;
    managedBadge?: "pro" | "vip";
    tier?: "free" | "elite" | "vip" | "managed" | "enterprise" | null;
    wechat?: string | null;
    whatsapp?: string | null;
    telegram?: string | null;
  };
}

export interface CityMeta {
  id: CityId;
  label: string;
  labelZh: string;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  labelZh: string;
}
