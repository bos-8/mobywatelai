import { getTranslations } from "next-intl/server";

export default async function AboutPage() {
  const t = await getTranslations("about");
  return <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
    <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="max-w-2xl leading-relaxed">{t("description")}</p>
    <p className="max-w-2xl leading-relaxed text-muted-foreground">{t("demo")}</p>
  </div>;
}
