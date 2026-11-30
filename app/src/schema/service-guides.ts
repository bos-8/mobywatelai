import pl from "../i18n/pl/services.json" with { type: "json" };
import en from "../i18n/en/services.json" with { type: "json" };
import de from "../i18n/de/services.json" with { type: "json" };
import { isAppLocale, DEFAULT_LOCALE } from "./i18n.ts";
import { isServiceId, type ServiceId } from "./services.ts";

export type ServiceGuide = Readonly<{ description: string; prepare: string; steps: readonly string[] }>;
const guides = { pl, en, de };
export function getServiceGuide(locale: unknown, service: unknown): ServiceGuide | null {
  if (!isServiceId(service)) return null;
  return guides[isAppLocale(locale) ? locale : DEFAULT_LOCALE][service];
}
export function serviceSource(service: ServiceId): string {
  if (service === "zusVisit") return "https://www.zus.pl/e-wizyta";
  if (service === "penaltyPoints") return "https://www.gov.pl/web/gov/sprawdz-swoje-punkty-karne";
  if (service === "mkaCard") return "https://mka.malopolska.pl/pytania-i-odpowiedzi";
  if (service === "internetAccess") return "https://www.gov.pl/web/instytut-lacznosci/sprawdz-dostepnosc-internetu-w-swojej-okolicy-przewodnik-po-internetgovpl";
  return "https://info.mobywatel.gov.pl/uslugi";
}
