"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "react-bootstrap-icons";
import { QRCodeSVG } from "qrcode.react";
import type { DemoPersona } from "@/schema/demo-personas";
import { getEmergencyCard, getPublicEmergencyContact } from "@/schema/emergency-cards";
import { createPersonQr, type QrMode } from "@/schema/qr";
import { PhoneIconButton } from "./icon-button";
import { QrCapture } from "./qr-capture";
import { QrResult } from "./qr-result";
import "./qr.css";

export function PhoneQrPanel({ persona, initialMode: mode, onClose }: { persona: DemoPersona; initialMode: QrMode; onClose: () => void }) {
  const t = useTranslations("home.qr");
  const title = useId(), back = useRef<HTMLButtonElement>(null);
  const [value, setValue] = useState<string | null>(null);
  const receive = useCallback((decoded: string) => setValue(decoded), []);
  const clear = useCallback(() => setValue(null), []);
  useEffect(() => { back.current?.focus(); }, []);
  const sharingEnabled = getEmergencyCard(persona.id)?.sharingEnabled;
  const publicContact = getPublicEmergencyContact(persona.id);
  return <section className="phone-qr-screen" aria-labelledby={title} data-phone-qr onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); onClose(); } }}>
    <header className="phone-qr-header"><PhoneIconButton ref={back} label={t("back")} onClick={onClose}><ArrowLeft aria-hidden="true" /></PhoneIconButton><h1 id={title}>{t(mode === "scan" ? "scanner" : mode === "identity" ? "identityDocument" : "emergencyCard")}</h1></header>
    <div className="phone-qr-scroll">
      {mode === "scan" ? <>
        <QrCapture onDecoded={receive} onBegin={clear} />
        {value !== null && <QrResult value={value} reader={persona} />}
      </> : mode === "emergency" && !sharingEnabled && !publicContact ? <p role="status" className="phone-qr-hint" data-qr-sharing-off>{t("sharingOff")}</p> : <div className="phone-qr-own" data-qr-own={mode}>
        <h2>{t(mode === "emergency" ? "emergencyCard" : "identityDocument")}</h2><p>{persona.name}</p>
        <QRCodeSVG value={createPersonQr(mode, persona.id)} size={208} marginSize={4} level="M" role="img" title={t("qrDescription", { name: persona.name })} aria-label={t("qrDescription", { name: persona.name })} />
        <p className="phone-qr-hint">{t(mode === "emergency" ? publicContact ? "publicContactOwnHint" : "emergencyHint" : "identityHint")}</p>
      </div>}
    </div>
  </section>;
}
