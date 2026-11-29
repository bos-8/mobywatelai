"use client";

import { useTranslations } from "next-intl";
import { Bell, Envelope } from "react-bootstrap-icons";
import { PhoneIconButton } from "./icon-button";
import type { CommunicationView } from "@/schema/phone-communications";

export type PhoneHeaderActionsProps = { onOpenCommunication: (view: CommunicationView) => void; unreadInbox: boolean; unreadNotifications: boolean };

export function PhoneHeaderActions({ onOpenCommunication, unreadInbox, unreadNotifications }: PhoneHeaderActionsProps) {
  const t = useTranslations("home.phone");
  return <div className="phone-app-actions">
    <PhoneIconButton label={t("inbox")} title={t("inbox")} data-phone-inbox notification={unreadInbox} onClick={() => onOpenCommunication("inbox")}><Envelope aria-hidden="true" /></PhoneIconButton>
    <PhoneIconButton label={t("notifications")} title={t("notifications")} data-phone-notifications notification={unreadNotifications} onClick={() => onOpenCommunication("notifications")}><Bell aria-hidden="true" /></PhoneIconButton>
  </div>;
}
