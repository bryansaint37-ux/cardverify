import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { VoucherBrandsGrid } from "@/components/marketing/voucher-brands-grid";
import { VoucherHero } from "@/components/marketing/voucher-hero";
import { VoucherPresentation } from "@/components/marketing/voucher-presentation";
import { isLocale } from "@/i18n/locales";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("home");

  return buildMetadata({
    title: t("meta.title"),
    path: "/",
    noIndex: true,
    locale: isLocale(locale) ? locale : undefined,
  });
}

export default function HomePage() {
  return (
    <>
      <VoucherHero />
      <VoucherBrandsGrid />
      <VoucherPresentation />
    </>
  );
}
