"use client";

import { useLayoutEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowLeft, Bell, Envelope, List, QrCode } from "react-bootstrap-icons";
import type { DemoDocumentKind, DemoPersona, DemoPersonaId } from "@/schema/demo-personas";
import type { DocumentLayout } from "@/schema/document-layout";
import { PhoneIconButton } from "./icon-button";
import { DocumentLayoutSelector } from "./document-layout-selector";

export type PhoneMenuProps = { onOpenMenu: () => void; menuOpen: boolean; menuId: string };

type DocumentHeader = { kind: DemoDocumentKind; title: string; titleId: string; onBack: () => void };

export function PhoneHeader({ onOpenMenu, menuOpen, menuId, onAction, onIdentityQr, documentView, pageTitle, layout, onLayout, persona, onPersona, onHome, onBack }: PhoneMenuProps & {
  onAction: (title: string) => void; onIdentityQr: () => void; documentView?: DocumentHeader; pageTitle: string;
  onBack?: () => void;
  layout: DocumentLayout; onLayout: (layout: DocumentLayout) => void; persona: DemoPersona; onPersona: (id: DemoPersonaId) => void; onHome: () => void;
}) {
  const t = useTranslations("home.phone");
  const navigation = useTranslations("common.navigation");
  const heading = useRef<HTMLHeadingElement>(null);
  const documentTitle = documentView?.title || (onBack ? pageTitle : undefined);
  useLayoutEffect(() => { if (documentTitle) heading.current?.focus({ preventScroll: true }); }, [documentTitle]);
  return <header className="phone-app-header" data-document-header={documentView?.kind} data-page-header={onBack ? "" : undefined}>
    {documentView && <PhoneIconButton label={t("documentDetails.back")} onClick={documentView.onBack} data-document-back
      data-identity-back={documentView.kind === "identity" ? "" : undefined}><ArrowLeft aria-hidden="true" /></PhoneIconButton>}
    {!documentView && onBack && <PhoneIconButton label={t("documentDetails.back")} onClick={onBack} data-phone-page-back><ArrowLeft aria-hidden="true" /></PhoneIconButton>}
    <button type="button" className="phone-app-mark phone-header-home" onClick={onHome} aria-label={t("documents")}><Image src="/demo/icon-mobywatel.svg" width={30} height={30} alt="" /></button>
    {documentView && <h1 ref={heading} id={documentView.titleId} className="phone-app-document-title" data-phone-document-title tabIndex={-1} title={documentView.title}>{documentView.title}</h1>}
    {!documentView && (pageTitle === t("documents") ? <DocumentLayoutSelector layout={layout} onLayout={onLayout} persona={persona} onPersona={onPersona} /> : <h1 ref={heading} className="phone-app-page-title" data-phone-page-title tabIndex={onBack ? -1 : undefined}>{pageTitle}</h1>)}
    <div className="phone-app-actions">
      {documentView?.kind === "identity" && <PhoneIconButton label={t("documentDetails.showQr")} onClick={onIdentityQr} data-document-identity-qr><QrCode aria-hidden="true" /></PhoneIconButton>}
      {!documentView && !onBack && <>
      <PhoneIconButton label={t("inbox")} notification onClick={() => onAction(t("inbox"))}><Envelope aria-hidden="true" /></PhoneIconButton>
      <PhoneIconButton label={t("notifications")} onClick={() => onAction(t("notifications"))}><Bell aria-hidden="true" /></PhoneIconButton>
      </>}
      <PhoneIconButton label={navigation("menu")} className="phone-menu-trigger" data-phone-menu
        aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls={menuId} onClick={onOpenMenu}><List aria-hidden="true" /></PhoneIconButton>
    </div>
  </header>;
}
