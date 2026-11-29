"use client";

import { useLayoutEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowLeft } from "react-bootstrap-icons";
import { PhoneHeaderActions, type PhoneHeaderActionsProps } from "./header-actions";
import type { DemoDocumentKind, DemoPersona, DemoPersonaId } from "@/schema/demo-personas";
import type { DocumentLayout } from "@/schema/document-layout";
import { PhoneIconButton } from "./icon-button";
import { DocumentLayoutSelector } from "./document-layout-selector";

export type PhoneMenuProps = { onOpenMenu: () => void; menuOpen: boolean; menuId: string };

type DocumentHeader = { kind: DemoDocumentKind; title: string; titleId: string; onBack: () => void };

export function PhoneHeader({ onOpenMenu, headerActions, documentView, pageTitle, layout, onLayout, persona, onPersona, onHome, onBack }: PhoneMenuProps & {
  headerActions: PhoneHeaderActionsProps; documentView?: DocumentHeader; pageTitle: string;
  onBack?: () => void;
  layout: DocumentLayout; onLayout: (layout: DocumentLayout) => void; persona: DemoPersona; onPersona: (id: DemoPersonaId) => void; onHome: () => void;
}) {
  const t = useTranslations("home.phone");
  const heading = useRef<HTMLHeadingElement>(null);
  const documentTitle = documentView?.title || (onBack ? pageTitle : undefined);
  useLayoutEffect(() => { if (documentTitle) heading.current?.focus({ preventScroll: true }); }, [documentTitle]);
  return <header className="phone-app-header" data-document-header={documentView?.kind} data-page-header={onBack ? "" : undefined}>
    <button type="button" className="phone-app-mark phone-header-home" onClick={onHome} aria-label={t("documents")}><Image src="/demo/icon-mobywatel.svg" width={30} height={30} alt="" /></button>
    <div className="phone-header-title">
    {documentView && <PhoneIconButton label={t("documentDetails.back")} onClick={documentView.onBack} className="phone-title-back" data-document-back
      data-identity-back={documentView.kind === "identity" ? "" : undefined}><ArrowLeft aria-hidden="true" /></PhoneIconButton>}
    {!documentView && onBack && <PhoneIconButton label={t("documentDetails.back")} onClick={onBack} className="phone-title-back" data-phone-page-back><ArrowLeft aria-hidden="true" /></PhoneIconButton>}
    {documentView && <h1 ref={heading} id={documentView.titleId} className="phone-app-document-title" data-phone-document-title tabIndex={-1} title={documentView.title}>{documentView.title}</h1>}
    {!documentView && (pageTitle === t("documents") ? <DocumentLayoutSelector layout={layout} onLayout={onLayout} persona={persona} onPersona={onPersona} onOpenMenu={onOpenMenu} /> : <h1 ref={heading} className="phone-app-page-title" data-phone-page-title tabIndex={onBack ? -1 : undefined}>{pageTitle}</h1>)}
    </div>
    <PhoneHeaderActions {...headerActions} />
  </header>;
}
