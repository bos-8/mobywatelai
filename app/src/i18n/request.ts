import "server-only";
import { getRequestConfig } from "next-intl/server";
import { locale as getRootLocale } from "next/root-params";
import { DEFAULT_LOCALE, isAppLocale } from "@/schema/i18n";
import { getMessagesForLocale } from "./catalogs";

export default getRequestConfig(async ({ locale: override }) => {
  const requested = override ?? await getRootLocale();
  const locale = isAppLocale(requested) ? requested : DEFAULT_LOCALE;
  return { locale, messages: getMessagesForLocale(locale), timeZone: "Europe/Warsaw" };
});
