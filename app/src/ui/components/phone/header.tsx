"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { Bell, Envelope, List, QrCodeScan } from "react-bootstrap-icons";
import { PhoneIconButton } from "./icon-button";

export type PhoneMenuProps = { onOpenMenu: () => void; menuOpen: boolean; menuId: string };

export function PhoneHeader({ onOpenMenu, menuOpen, menuId, onAction, onScan }: PhoneMenuProps & { onAction: (title: string) => void; onScan: () => void }) {
  const t = useTranslations("home.phone");
  const navigation = useTranslations("common.navigation");
  return <header className="phone-app-header">
    <span className="phone-app-mark" aria-hidden="true"><Image src="/demo/icon-mobywatel.svg" width={30} height={30} alt="" /></span>
    <div className="phone-app-actions">
      <PhoneIconButton label={t("scan")} onClick={onScan} data-phone-scan><QrCodeScan aria-hidden="true" /></PhoneIconButton>
      <PhoneIconButton label={t("inbox")} notification onClick={() => onAction(t("inbox"))}><Envelope aria-hidden="true" /></PhoneIconButton>
      <PhoneIconButton label={t("notifications")} onClick={() => onAction(t("notifications"))}><Bell aria-hidden="true" /></PhoneIconButton>
      <PhoneIconButton label={navigation("menu")} className="phone-menu-trigger" data-phone-menu
        aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls={menuId} onClick={onOpenMenu}><List aria-hidden="true" /></PhoneIconButton>
    </div>
  </header>;
}
