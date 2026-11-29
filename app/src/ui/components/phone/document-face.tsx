"use client";

import { useId, useState, type CSSProperties } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { CarFront, CreditCard2Front, Eye, EyeSlash, HeartPulse, Mortarboard, People, PersonBadge, QrCodeScan, ShieldCheck } from "react-bootstrap-icons";
import { DocumentCardData } from "./document-card-data";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { getDemoVehicle } from "@/schema/demo-vehicles";
import { getEmergencyCard, getPublicEmergencyContact } from "@/schema/emergency-cards";

type DocumentVisual = { icon: typeof CreditCard2Front; backgroundColor: string; image?: string; cornerColor?: string };
export const documentVisuals: Record<DemoDocumentKind, DocumentVisual> = {
  identity: { icon: CreditCard2Front, backgroundColor: "#006eb7", image: "/demo/card-mdowod-bez.png", cornerColor: "#0088e9" },
  driving: { icon: CreditCard2Front, backgroundColor: "#804d98", image: "/demo/card-prawo-jazdy-bez.png", cornerColor: "#b54755" },
  vehicle: { icon: CarFront, backgroundColor: "#db842c", image: "/demo/card-vehicle-pattern.webp" },
  school: { icon: PersonBadge, backgroundColor: "#963d6d", image: "/demo/card-legitymacja-bez.png", cornerColor: "#2aa488" },
  student: { icon: Mortarboard, backgroundColor: "#963d6d", image: "/demo/card-legitymacja-bez.png", cornerColor: "#2aa488" },
  family: { icon: People, backgroundColor: "#176348", image: "/demo/card-kdr-bez.png", cornerColor: "#703fb3" },
  pension: { icon: PersonBadge, backgroundColor: "#386a72", image: "/demo/card-linework.svg" },
  disability: { icon: PersonBadge, backgroundColor: "#514f8e", image: "/demo/card-linework.svg" },
  professional: { icon: ShieldCheck, backgroundColor: "#285d8e", image: "/demo/card-linework.svg" },
  qualification: { icon: PersonBadge, backgroundColor: "#276c63", image: "/demo/card-linework.svg" },
  medical: { icon: HeartPulse, backgroundColor: "#a33355", image: "/demo/card-health-pattern.webp" },
  protection: { icon: ShieldCheck, backgroundColor: "#386e81", image: "/demo/card-linework.svg" },
};

/** Decorative portrait shared by document cards and their read-only details. */
export function DocumentPortrait({ persona }: { persona: DemoPersona }) {
  return <span className="phone-avatar" aria-hidden="true">
    <Image src={persona.portrait} width={256} height={336} sizes="74px" alt="" />
  </span>;
}

export function getDocumentAppearance(persona: DemoPersona, kind: DemoDocumentKind): CSSProperties {
  const { backgroundColor, image } = documentVisuals[kind], vehicle = getDemoVehicle(persona.id);
  return { backgroundColor, color: "#fff", backgroundImage: kind === "vehicle" && vehicle && image ? `url("${image}"), url("${vehicle.image}")` : image ? `url("${image}")` : undefined,
    backgroundBlendMode: kind === "vehicle" && vehicle ? "soft-light, normal" : undefined };
}

export function DocumentContents({ persona, kind }: { persona: DemoPersona; kind: DemoDocumentKind }) {
  const t = useTranslations("home.phone"), vehicle = getDemoVehicle(persona.id);
  return kind === "vehicle" ? <span className="phone-vehicle-content" data-vehicle-registration={vehicle?.registration}><span>{vehicle?.registration || t("vehicleLabel")}</span></span>
    : <span className="phone-identity-content"><DocumentPortrait persona={persona} /><span><strong>{persona.name}</strong><small>{kind === "driving" ? persona.id === "A02" ? "B2" : persona.id === "A08" ? "B / C / CE" : "B" : t("cardHolder")}</small></span></span>;
}

export function DocumentQrCorner({ persona, kind, onShowQr }: { persona: DemoPersona; kind: DemoDocumentKind; onShowQr: (kind: DemoDocumentKind) => void }) {
  const t = useTranslations("home.phone"), Icon = documentVisuals[kind].icon;
  const title = kind === "driving" && persona.id === "A02" ? t("temporaryDriving") : t(`cards.${kind}`);
  const available = kind !== "medical" || Boolean(getEmergencyCard(persona.id)?.sharingEnabled || getPublicEmergencyContact(persona.id));
  return <button type="button" className="phone-document-corner" data-card-qr={kind} onClick={() => onShowQr(kind)} aria-label={`${t("documentDetails.showQr")} — ${title}`} title={t("documentDetails.showQr")}>
    <span className={`phone-document-emblem${available ? " phone-document-emblem-animated" : ""}`} data-card-emblem aria-hidden="true">
      <span className="phone-document-symbol">{kind === "identity" ? <Image src="/demo/card-eagle.svg" width={32} height={32} alt="" /> : <Icon />}</span>
      {available && <span className="phone-document-qr-symbol"><QrCodeScan /></span>}
    </span>
  </button>;
}

export function DocumentHero({ persona, kind, onShowQr }: { persona: DemoPersona; kind: DemoDocumentKind; onShowQr: (kind: DemoDocumentKind) => void }) {
  const t = useTranslations("home.phone"), { icon: Icon, backgroundColor, cornerColor } = documentVisuals[kind];
  const [visible, setVisible] = useState(false);
  const dataId = useId(), VisibilityIcon = visible ? EyeSlash : Eye;
  const title = kind === "driving" && persona.id === "A02" ? t("temporaryDriving") : t(`cards.${kind}`);
  return <div className="phone-document phone-document-hero ui-card" data-document-hero={kind} data-data-visible={visible} style={{ ...getDocumentAppearance(persona, kind), "--document-color": cornerColor || backgroundColor } as CSSProperties}>
    <span className="ui-card-header"><span className="ui-card-icon" aria-hidden="true"><Icon /></span><span className="ui-card-title">{title}</span></span>
    <DocumentContents persona={persona} kind={kind} />
    <button type="button" className="phone-document-data-toggle" data-document-toggle-data aria-expanded={visible} aria-controls={dataId} onClick={() => setVisible(value => !value)}><VisibilityIcon aria-hidden="true" />{t(`documentDetails.${visible ? "hideData" : "showData"}`)}</button>
    <div id={dataId} className="phone-document-on-card" data-document-card-data hidden={!visible}>
      {visible && <DocumentCardData persona={persona} kind={kind} />}
    </div>
    <DocumentQrCorner persona={persona} kind={kind} onShowQr={onShowQr} />
  </div>;
}

