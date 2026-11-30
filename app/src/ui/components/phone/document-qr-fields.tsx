"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { DemoPersonaId } from "@/schema/demo-personas";
import type { QrDocumentKind } from "@/schema/qr";
import { getDemoDocumentDetails } from "@/schema/demo-document-details";
import { CardFields } from "@/ui/basic/card";
import { ExclamationCircle } from "react-bootstrap-icons";
import { getDemoDocumentValidity } from "@/schema/document-validity";

export function DocumentQrFields({ personaId, kind }: { personaId: DemoPersonaId; kind: QrDocumentKind }) {
  const t = useTranslations("home.phone"), qr = useTranslations("home.qr"), format = useFormatter();
  const document = getDemoDocumentDetails(personaId, kind);
  if (!document) return <p>{qr("notProvided")}</p>;
  const fields = [
    { label: t("documentDetails.fields.documentNumber"), value: document.number },
    ...document.fields.map(field => ({ label: t(`documentDetails.fields.${field.label}`), value: field.format === "date"
      ? format.dateTime(new Date(`${field.value}T00:00:00Z`), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
      : field.format === "message" ? t(`documentDetails.values.${field.value}`) : field.value })),
  ];
  return <div data-qr-document={kind}><h3>{t(kind === "driving" && personaId === "A02" ? "temporaryDriving" : `cards.${kind}`)}</h3>
    {getDemoDocumentValidity(personaId, kind) === "expired" && <p className="phone-scanned-expired" data-qr-document-validity="expired"><ExclamationCircle aria-hidden="true" />{t("identityDetails.status.expired")}</p>}
    <CardFields fields={fields} /></div>;
}
