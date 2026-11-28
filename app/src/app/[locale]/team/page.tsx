import { getTranslations } from "next-intl/server";

export default async function TeamPage() {
  const t = await getTranslations("team");
  return <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
    <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="leading-relaxed text-muted-foreground">{t("description")}</p>
  </div>;
}
