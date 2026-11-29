"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { documentVisuals } from "./document-face";

export function QrDocumentSelector({ persona, available, selected, onSelect }: {
  persona: DemoPersona; available: readonly DemoDocumentKind[]; selected: DemoDocumentKind; onSelect: (kind: DemoDocumentKind) => void;
}) {
  const t = useTranslations("home.qr"), phone = useTranslations("home.phone"), name = useId();
  return <fieldset className="phone-qr-document-selector" data-qr-document-selector>
    <legend>{t("chooseDocument")}</legend>
    <div>{available.map(kind => {
      const Icon = documentVisuals[kind].icon;
      return <label key={kind} className="phone-qr-document-choice" data-qr-document-choice={kind}>
        <Icon aria-hidden="true" /><span>{phone(kind === "driving" && persona.id === "A02" ? "temporaryDriving" : `cards.${kind}`)}</span>
        <input type="radio" name={name} value={kind} checked={selected === kind} onChange={() => onSelect(kind)} />
      </label>;
    })}</div>
  </fieldset>;
}
