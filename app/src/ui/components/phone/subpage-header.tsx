"use client";

import type { Ref } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "react-bootstrap-icons";
import { PhoneIconButton } from "./icon-button";
import { PhoneHeaderActions, type PhoneHeaderActionsProps } from "./header-actions";

/** Uses the same shell and typography as the document and task headers. */
export function PhoneSubpageHeader({ title, titleId, backLabel, backRef, onBack, onHome, headerActions }: {
  title: string; titleId: string; backLabel: string; backRef?: Ref<HTMLButtonElement>; onBack: () => void; onHome: () => void; headerActions: PhoneHeaderActionsProps;
}) {
  const t = useTranslations("home.phone");
  return <header className="phone-app-header phone-qr-header" data-page-header>
    <button type="button" className="phone-app-mark phone-header-home" onClick={onHome} aria-label={t("documents")}><Image src="/demo/icon-mobywatel.svg" width={30} height={30} alt="" /></button>
    <div className="phone-header-title">
    <PhoneIconButton ref={backRef} label={backLabel} className="phone-title-back" onClick={onBack}><ArrowLeft aria-hidden="true" /></PhoneIconButton>
    <h1 id={titleId} className="phone-app-page-title phone-app-document-title" data-phone-page-title>{title}</h1>
    </div>
    <PhoneHeaderActions {...headerActions} />
  </header>;
}
