import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { isAppLocale } from "@/schema/i18n";

export default async function PreviousTeamPage({ params }: PageProps<"/[locale]/about/team">) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  redirect({ href: "/about#team", locale });
}
