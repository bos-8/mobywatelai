"use client";

import { useTranslations } from "next-intl";
import { Bell, Envelope } from "react-bootstrap-icons";
import { PhoneIconButton } from "./icon-button";

export function PhoneHeaderActions({ onAction }: { onAction: (title: string) => void }) {
  const t = useTranslations("home.phone");
  return <div className="phone-app-actions">
    <PhoneIconButton label={t("inbox")} title={t("inbox")} data-phone-inbox notification onClick={() => onAction(t("inbox"))}><Envelope aria-hidden="true" /></PhoneIconButton>
    <PhoneIconButton label={t("notifications")} title={t("notifications")} data-phone-notifications onClick={() => onAction(t("notifications"))}><Bell aria-hidden="true" /></PhoneIconButton>
  </div>;
}
