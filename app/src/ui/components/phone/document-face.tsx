"use client";

import { useId, useState, type CSSProperties } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { CarFront, CreditCard2Front, Eye, EyeSlash, HeartPulse, Mortarboard, People, PersonBadge, QrCodeScan, ShieldCheck } from "react-bootstrap-icons";
import { DocumentCardData } from "./document-card-data";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { getDemoVehicle } from "@/schema/demo-vehicles";
import { getEmergencyCard, getMissingHealthFields, getPublicEmergencyContact } from "@/schema/emergency-cards";
import { getDemoDocumentDetails } from "@/schema/demo-document-details";
import { getDemoDocumentValidity } from "@/schema/document-validity";
import { PersonalDocumentFront } from "./personal-document-front";
import "./personal-document-front.css";

type DocumentVisual = { icon: typeof CreditCard2Front; backgroundColor: string; image?: string; cornerColor?: string };
export const documentVisuals: Record<DemoDocumentKind, DocumentVisual> = {
  identity: { icon: CreditCard2Front, backgroundColor: "#006eb7", image: "/demo/card-mdowod-bez.png", cornerColor: "#0088e9" },
  driving: { icon: CreditCard2Front, backgroundColor: "#804d98", image: "/demo/card-prawo-jazdy-bez.png", cornerColor: "#b54755" },
  vehicle: { icon: CarFront, backgroundColor: "#db842c", image: "/demo/card-vehicle-pattern.webp" },
  school: { icon: PersonBadge, backgroundColor: "#963d6d", image: "/demo/card-legitymacja-bez.png", cornerColor: "#2aa488" },
  student: { icon: Mortarboard, backgroundColor: "#963d6d", image: "/demo/card-legitymacja-bez.png", cornerColor: "#2aa488" },
  doctoral: { icon: Mortarboard, backgroundColor: "#553c82", image: "/demo/card-linework.svg", cornerColor: "#7651a5" },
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

export function DocumentCardTitle({ title, expired }: { title: string; expired: boolean }) {
  const t = useTranslations("home.phone");
  return expired ? <span className="phone-card-title-status"><span>{title}</span><small data-card-expired-badge>{t("expiredDocumentShort")}</small></span> : title;
}

export function getDocumentAppearance(persona: DemoPersona, kind: DemoDocumentKind): CSSProperties {
  const { backgroundColor, image } = documentVisuals[kind], vehicle = getDemoVehicle(persona.id);
  if (getDemoDocumentValidity(persona.id, kind) === "expired") return {
    backgroundColor: "#951a31", color: "#fff", backgroundImage: image ? `linear-gradient(110deg, #8d1029e0, #b51e3bbf), url("${image}")` : undefined,
  };
  return { backgroundColor, color: "#fff", backgroundImage: kind === "vehicle" && vehicle && image ? `url("${image}"), url("${vehicle.image}")` : image ? `url("${image}")` : undefined,
    backgroundBlendMode: kind === "vehicle" && vehicle ? "soft-light, normal" : undefined };
}

export function DocumentContents({ persona, kind }: { persona: DemoPersona; kind: DemoDocumentKind }) {
  const t = useTranslations("home.phone"), vehicle = getDemoVehicle(persona.id);
  const detailValues = useTranslations("home.phone.documentDetails.values");
  const fields = getDemoDocumentDetails(persona.id, kind)?.fields;
  const field = (label: string) => fields?.find(item => item.label === label)?.value ?? "";
  let caption = t("cardHolder");
  switch (kind) {
    case "identity": caption = t("cardContext.identity", { age: persona.age, city: persona.city }); break;
    case "driving": caption = field("categories"); break;
    case "school": caption = t("cardContext.school", { group: field("class"), year: field("schoolYear") }); break;
    case "student": caption = t("cardContext.student", { semester: field("semester") }); break;
    case "doctoral": caption = t("cardContext.doctoral", { year: field("yearOfStudy") }); break;
    case "family": caption = t("cardContext.family", { count: Number(field("childrenCount")) }); break;
    case "pension": caption = detailValues(field("benefitType")); break;
    case "professional": caption = detailValues(field("specialty")); break;
    case "qualification": caption = detailValues(field("profession")); break;
    case "disability": caption = detailValues(field("degree")); break;
    case "protection": caption = t("cardContext.protection", { city: persona.city }); break;
    case "medical": {
      const card = getEmergencyCard(persona.id), missing = getMissingHealthFields(card);
      caption = !card?.sharingEnabled ? t("cardContext.healthPrivate") : card.publicContactEnabled ? t("cardContext.healthIce")
        : missing.length ? t("cardContext.healthMissing", { count: missing.length }) : t("cardContext.healthReady");
      break;
    }
  }
  return kind === "vehicle" ? <span className="phone-vehicle-content" data-vehicle-registration={vehicle?.registration}><span>{vehicle?.registration || t("vehicleLabel")}</span><small>{vehicle?.model}</small></span>
    : <span className="phone-identity-content"><DocumentPortrait persona={persona} /><span><strong>{persona.name}</strong><small data-card-context={kind} title={caption}>{caption}</small></span></span>;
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
  const validity = getDemoDocumentValidity(persona.id, kind);
  const personal = kind === "identity" || kind === "driving";
  return <div className="phone-document phone-document-hero ui-card" data-document-hero={kind} data-personal-kind={personal ? kind : undefined} data-document-validity={validity} data-data-visible={visible} style={{ ...getDocumentAppearance(persona, kind), "--document-color": validity === "expired" ? "#a51c36" : cornerColor || backgroundColor } as CSSProperties}>
    <span className="ui-card-header"><span className="ui-card-icon" aria-hidden="true"><Icon /></span><span className="ui-card-title"><DocumentCardTitle title={title} expired={validity === "expired"} /></span></span>
    {personal ? <PersonalDocumentFront persona={persona} kind={kind} visible={visible} dataId={dataId} /> : <DocumentContents persona={persona} kind={kind} />}
    <button type="button" className="phone-document-data-toggle" data-document-toggle-data aria-expanded={visible} aria-controls={dataId} onClick={() => setVisible(value => !value)}><VisibilityIcon aria-hidden="true" />{t(`documentDetails.${visible ? "hideData" : "showData"}`)}</button>
    {!personal && <div id={dataId} className="phone-document-on-card" data-document-card-data hidden={!visible}>
      {visible && <DocumentCardData persona={persona} kind={kind} />}
    </div>}
    <DocumentQrCorner persona={persona} kind={kind} onShowQr={onShowQr} />
  </div>;
}

