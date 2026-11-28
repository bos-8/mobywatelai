"use client";

import { useLayoutEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowLeft, Bell, Envelope, List, QrCode } from "react-bootstrap-icons";
import type { DemoDocumentKind } from "@/schema/demo-personas";
import { PhoneIconButton } from "./icon-button";

export type PhoneMenuProps = { onOpenMenu: () => void; menuOpen: boolean; menuId: string };

type DocumentHeader = { kind: DemoDocumentKind; title: string; titleId: string; onBack: () => void };

export function PhoneHeader({ onOpenMenu, menuOpen, menuId, onAction, onIdentityQr, documentView }: PhoneMenuProps & { onAction: (title: string) => void; onIdentityQr: () => void; documentView?: DocumentHeader }) {
  const t = useTranslations("home.phone");
  const navigation = useTranslations("common.navigation");
  const heading = useRef<HTMLHeadingElement>(null);
  const documentTitle = documentView?.title;
  useLayoutEffect(() => { if (documentTitle) heading.current?.focus({ preventScroll: true }); }, [documentTitle]);
  return <header className="phone-app-header" data-document-header={documentView?.kind}>
    {documentView && <PhoneIconButton label={t("documentDetails.back")} onClick={documentView.onBack} data-document-back
      data-identity-back={documentView.kind === "identity" ? "" : undefined}><ArrowLeft aria-hidden="true" /></PhoneIconButton>}
    <span className="phone-app-mark" aria-hidden="true"><Image src="/demo/icon-mobywatel.svg" width={30} height={30} alt="" /></span>
    {documentView && <h1 ref={heading} id={documentView.titleId} className="phone-app-document-title" data-phone-document-title tabIndex={-1} title={documentView.title}>{documentView.title}</h1>}
    <div className="phone-app-actions">
      {documentView?.kind === "identity" && <PhoneIconButton label={t("documentDetails.showQr")} onClick={onIdentityQr} data-document-identity-qr><QrCode aria-hidden="true" /></PhoneIconButton>}
      {!documentView && <>
      <PhoneIconButton label={t("inbox")} notification onClick={() => onAction(t("inbox"))}><Envelope aria-hidden="true" /></PhoneIconButton>
      <PhoneIconButton label={t("notifications")} onClick={() => onAction(t("notifications"))}><Bell aria-hidden="true" /></PhoneIconButton>
      </>}
      <PhoneIconButton label={navigation("menu")} className="phone-menu-trigger" data-phone-menu
        aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls={menuId} onClick={onOpenMenu}><List aria-hidden="true" /></PhoneIconButton>
    </div>
  </header>;
}
