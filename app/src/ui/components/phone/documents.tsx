"use client";

import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { ExclamationCircle, PlusLg } from "react-bootstrap-icons";
import { getDemoDocumentValidity } from "@/schema/document-validity";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { PhoneDocumentCard } from "./document-card";
import { DocumentCardTitle, DocumentContents, DocumentQrCorner, documentVisuals, getDocumentAppearance } from "./document-face";
import type { DocumentLayout } from "@/schema/document-layout";
import "./document-layouts.css";

export function PhoneDocuments({ persona, layout, onSelect, onShowQr }: { persona: DemoPersona; layout: DocumentLayout; onSelect: (title: string, kind: DemoDocumentKind) => void; onShowQr: (kind: DemoDocumentKind) => void }) {
  const t = useTranslations("home.phone");

  return <section aria-label={t("documents")} data-phone-persona={persona.id}>
    <p className="phone-document-count">{t("documentCount", { count: persona.documents.length })}</p>
    <div key={layout} className="phone-documents" data-layout={layout} style={{ "--card-count": persona.documents.length } as CSSProperties} onScroll={event => {
      if (layout !== "carousel" && layout !== "vertical") return;
      const container = event.currentTarget, bounds = container.getBoundingClientRect(), vertical = layout === "vertical";
      const slots = Array.from(container.querySelectorAll<HTMLElement>(".phone-document-slot"));
      const distances = slots.map(slot => { const rect = slot.getBoundingClientRect(); return Math.abs(vertical ? rect.top + rect.height / 2 - bounds.top - bounds.height / 2 : rect.left + rect.width / 2 - bounds.left - bounds.width / 2); });
      const closest = distances.indexOf(Math.min(...distances));
      slots.forEach((slot, index) => { slot.dataset.active = String(index === closest); });
    }}>
      {(layout === "stack" ? [...persona.documents].reverse() : persona.documents).map((kind, index) => {
        const { icon: Icon, backgroundColor, cornerColor } = documentVisuals[kind];
        const title = kind === "driving" && persona.id === "A02" ? t("temporaryDriving") : t(`cards.${kind}`);
        const validity = getDemoDocumentValidity(persona.id, kind), expired = validity === "expired";
        return <div key={kind} className="phone-document-slot" data-active={index === 0} style={{ "--card-index": index, "--document-color": expired ? "#a51c36" : cornerColor || backgroundColor } as CSSProperties}>
          <PhoneDocumentCard title={<DocumentCardTitle title={title} expired={expired} />} aria-label={expired ? `${title} — ${t("identityDetails.status.expired")}` : title} icon={<Icon />}
          footer={expired ? <span className="phone-card-expired"><ExclamationCircle aria-hidden="true" />{t("identityDetails.status.expired")}</span> : t("details")} className="phone-document" data-phone-document={kind} data-document-validity={validity}
          style={getDocumentAppearance(persona, kind)} onClick={event => {
            const slot = event.currentTarget.parentElement;
            if ((layout === "carousel" || layout === "vertical") && slot?.dataset.active !== "true") {
              slot?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: layout === "vertical" ? "center" : "nearest", inline: layout === "carousel" ? "center" : "nearest" }); return;
            }
            onSelect(title, kind);
          }}>
          <DocumentContents persona={persona} kind={kind} />
        </PhoneDocumentCard>
        <DocumentQrCorner persona={persona} kind={kind} onShowQr={onShowQr} />
        </div>;
      })}
    </div>
    <div className="phone-documents-actions"><button type="button" className="phone-add-document" disabled data-add-document><PlusLg aria-hidden="true" />{t("addDocument")}</button></div>
  </section>;
}
