"use client";

import { useTranslations } from "next-intl";
import { ChatDots } from "react-bootstrap-icons";

export { PhoneServices } from "./services";

export function PhoneAssistant() {
  const t = useTranslations("home.phone");
  return <section className="phone-section-page phone-assistant-page" data-phone-assistant>
    <ChatDots aria-hidden="true" /><p>{t("placeholder")}</p>
  </section>;
}
