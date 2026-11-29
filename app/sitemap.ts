import type { MetadataRoute } from "next";
import { getSeedDirectoryVenues } from "@/lib/data";
import { pairsFromVenues } from "@/lib/local-seo-shared";
import { getSiteUrl } from "@/lib/site";

const LOCALES = ["en", "zh"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteUrl();
  const paths = [
    "",
    "/partners",
    "/community",
    "/vip-pass",
    "/terms",
    "/privacy",
    "/report",
  ];

  const rootEntry: MetadataRoute.Sitemap[number] = {
    url: origin,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 1,
    alternates: {
      languages: {
        "en-AU": `${origin}/en`,
        "zh-Hans": `${origin}/zh`,
        "x-default": `${origin}/en`,
      },
    },
  };

  const staticEntries = paths.flatMap((path) => {
    const en = `${origin}/en${path}`;
    const zh = `${origin}/zh${path}`;
    return [
      {
        url: en,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: path === "" ? 1 : 0.6,
        alternates: {
          languages: {
            "en-AU": en,
            "zh-Hans": zh,
            "x-default": en,
          },
        },
      },
      {
        url: zh,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: path === "" ? 0.9 : 0.5,
        alternates: {
          languages: {
            "en-AU": en,
            "zh-Hans": zh,
            "x-default": en,
          },
        },
      },
    ];
  });

  const catalog = getSeedDirectoryVenues();

  // Clean EN suburb URLs (`/melbourne/south-melbourne`) plus zh locale paths.
  const suburbEntries = pairsFromVenues(catalog).flatMap((pair) => {
    const clean = `${origin}/${pair.city}/${pair.suburbSlug}`;
    const zh = `${origin}/zh/${pair.city}/${pair.suburbSlug}`;
    return [
      {
        url: clean,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: 0.8,
        alternates: {
          languages: {
            "en-AU": clean,
            "zh-Hans": zh,
            "x-default": clean,
          },
        },
      },
      {
        url: zh,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: 0.7,
        alternates: {
          languages: {
            "en-AU": clean,
            "zh-Hans": zh,
            "x-default": clean,
          },
        },
      },
    ];
  });

  const venueEntries = catalog
    .filter((venue) => !venue.fictional)
    .flatMap((venue) =>
      LOCALES.map((locale) => ({
        url: `${origin}/${locale}/venue/${venue.id}`,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: locale === "en" ? 0.7 : 0.6,
        alternates: {
          languages: {
            "en-AU": `${origin}/en/venue/${venue.id}`,
            "zh-Hans": `${origin}/zh/venue/${venue.id}`,
            "x-default": `${origin}/en/venue/${venue.id}`,
          },
        },
      })),
    );

  return [rootEntry, ...staticEntries, ...suburbEntries, ...venueEntries];
}
