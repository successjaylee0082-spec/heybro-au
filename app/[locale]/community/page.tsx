import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommunityPageClient } from "@/components/heybro/CommunityPageClient";
import { isLocale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Community Discussions",
  description:
    "Aussie nightlife community threads, Reddit discussions, and discreet tips for Sydney and Melbourne venues.",
  robots: { index: true, follow: true },
};

export default async function CommunityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <CommunityPageClient />;
}
