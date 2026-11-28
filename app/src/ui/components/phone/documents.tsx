"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { CarFront, CreditCard2Front, HeartPulse, Mortarboard, People, PersonBadge, ShieldCheck } from "react-bootstrap-icons";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { PhoneDocumentCard } from "./document-card";
import { getDemoVehicle } from "@/schema/demo-vehicles";

type DocumentVisual = { icon: typeof CreditCard2Front; backgroundColor: string; image?: string };
export const documentVisuals: Record<DemoDocumentKind, DocumentVisual> = {
  identity: { icon: CreditCard2Front, backgroundColor: "#006eb7", image: "/demo/card-mdowod-bez.png" },
  driving: { icon: CreditCard2Front, backgroundColor: "#804d98", image: "/demo/card-prawo-jazdy-bez.png" },
  vehicle: { icon: CarFront, backgroundColor: "#db842c", image: "/demo/card-vehicle-pattern.webp" },
  school: { icon: PersonBadge, backgroundColor: "#963d6d", image: "/demo/card-legitymacja-bez.png" },
  student: { icon: Mortarboard, backgroundColor: "#963d6d", image: "/demo/card-legitymacja-bez.png" },
  family: { icon: People, backgroundColor: "#176348", image: "/demo/card-kdr-bez.png" },
  pension: { icon: PersonBadge, backgroundColor: "#386a72" },
  disability: { icon: PersonBadge, backgroundColor: "#514f8e" },
  professional: { icon: ShieldCheck, backgroundColor: "#285d8e" },
  qualification: { icon: PersonBadge, backgroundColor: "#276c63" },
  medical: { icon: HeartPulse, backgroundColor: "#a33355", image: "/demo/card-health-pattern.webp" },
  protection: { icon: ShieldCheck, backgroundColor: "#386e81" },
};

/** Decorative portrait shared by document cards and their read-only details. */
export function DocumentPortrait({ persona }: { persona: DemoPersona }) {
  return <span className="phone-avatar" aria-hidden="true">
    <Image src={persona.portrait} width={256} height={336} sizes="74px" alt="" />
  </span>;
}

export function PhoneDocuments({ persona, onSelect }: { persona: DemoPersona; onSelect: (title: string, kind: DemoDocumentKind) => void }) {
  const t = useTranslations("home.phone");
  const vehicle = getDemoVehicle(persona.id);
  return <section aria-label={t("documents")} data-phone-persona={persona.id}>
    <div className="phone-heading"><h1>{t("documents")}</h1><span>{t("documentCount", { count: persona.documents.length })}</span></div>
    <div className="phone-documents" style={{ "--card-count": persona.documents.length } as CSSProperties}>
      {[...persona.documents].reverse().map((kind, index) => {
        const { icon: Icon, backgroundColor, image } = documentVisuals[kind];
        const background = kind === "vehicle" && vehicle && image
          ? `url("${image}"), url("${vehicle.image}")` : image ? `url("${image}")` : undefined;
        const title = kind === "driving" && persona.id === "A02" ? t("temporaryDriving") : t(`cards.${kind}`);
        return <PhoneDocumentCard key={kind} title={title} aria-label={title} icon={<Icon />}
          footer={t("details")} className="phone-document" data-phone-document={kind}
          appearance={{ backgroundColor, backgroundImage: background, color: "#fff" }}
          style={{ "--card-index": index, "--document-color": backgroundColor, backgroundBlendMode: kind === "vehicle" && vehicle ? "soft-light, normal" : undefined } as CSSProperties} onClick={() => onSelect(title, kind)}>
          <span className="phone-document-corner" aria-hidden="true"><span className="phone-document-emblem" data-card-emblem>
            {kind === "identity" ? <Image src="/demo/card-eagle.svg" width={32} height={32} alt="" /> : <Icon />}
          </span></span>
          {kind === "vehicle" ? <span className="phone-vehicle-content" data-vehicle-registration={vehicle?.registration}><span>{vehicle?.registration || t("vehicleLabel")}</span></span>
            : <span className="phone-identity-content"><DocumentPortrait persona={persona} />
              <span><strong>{persona.name}</strong><small>{kind === "driving" ? (persona.id === "A02" ? "B2" : persona.id === "A08" ? "B / C / CE" : "B") : t("cardHolder")}</small></span>
            </span>}
        </PhoneDocumentCard>;
      })}
    </div>
  </section>;
}
