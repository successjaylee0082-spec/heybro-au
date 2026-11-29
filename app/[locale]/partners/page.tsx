import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { B2BCashflowHub } from "@/components/partners/B2BCashflowHub";
import { isLocale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Partner with HeyBro Directory — B2B listings, cashflow tools, and verified nightlife marketing for Australian venues.",
  robots: { index: true, follow: true },
};

export default async function PartnersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="partners-page">
      <B2BCashflowHub locale={locale} />
    </div>
  );
}
