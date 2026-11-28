"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, HeartPulse, List } from "react-bootstrap-icons";
import { QRCodeSVG } from "qrcode.react";
import type { DemoPersona } from "@/schema/demo-personas";
import { getEmergencyCard } from "@/schema/emergency-cards";
import { createPersonQr, type QrMode } from "@/schema/qr";
import { PhoneIconButton } from "./icon-button";
import type { PhoneMenuProps } from "./header";
import { QrCapture } from "./qr-capture";
import { QrResult } from "./qr-result";
import "./qr.css";

export function PhoneQrPanel({ persona, initialMode, locked, onClose }: { persona: DemoPersona; initialMode: QrMode; locked: boolean; onClose: () => void }) {
  const t = useTranslations("home.qr");
  const title = useId(), back = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<QrMode>(initialMode);
  const [value, setValue] = useState<string | null>(null);
  const receive = useCallback((decoded: string) => setValue(decoded), []);
  const clear = useCallback(() => setValue(null), []);
  useEffect(() => { back.current?.focus(); }, []);
  const sharingEnabled = getEmergencyCard(persona.id)?.sharingEnabled;
  return <section className="phone-qr-screen" aria-labelledby={title} data-phone-qr onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); onClose(); } }}>
    <header className="phone-qr-header"><PhoneIconButton ref={back} label={t("back")} onClick={onClose}><ArrowLeft aria-hidden="true" /></PhoneIconButton><h1 id={title}>{t("title")}</h1></header>
    <div className="phone-qr-scroll">
      {!locked && <div className="phone-qr-tabs" role="group" aria-label={t("mode")}>
        {(["scan", "identity", "emergency"] as const).map(item => <button key={item} type="button" aria-pressed={mode === item} data-qr-mode={item} onClick={() => { setMode(item); setValue(null); }}>{t(`modes.${item}`)}</button>)}
      </div>}
      {mode === "scan" ? <>
        <QrCapture onDecoded={receive} onBegin={clear} />
        {value !== null && <QrResult value={value} reader={persona} />}
      </> : mode === "emergency" && !sharingEnabled ? <p role="status" className="phone-qr-hint" data-qr-sharing-off>{t("sharingOff")}</p> : <div className="phone-qr-own" data-qr-own={mode}>
        <h2>{t(mode === "emergency" ? "emergencyCard" : "identityDocument")}</h2><p>{persona.name}</p>
        <QRCodeSVG value={createPersonQr(mode, persona.id)} size={208} marginSize={4} level="M" role="img" title={t("qrDescription", { name: persona.name })} aria-label={t("qrDescription", { name: persona.name })} />
        <p className="phone-qr-hint">{t(mode === "emergency" ? "emergencyHint" : "identityHint")}</p>
      </div>}
    </div>
  </section>;
}

export function PhoneLockScreen({ name, onUnlock, onEmergency, onOpenMenu, menuOpen, menuId }: PhoneMenuProps & { name: string; onUnlock: () => void; onEmergency: () => void }) {
  const t = useTranslations("home.qr");
  const navigation = useTranslations("common.navigation");
  return <section className="phone-lock-screen" aria-label={t("locked")} data-phone-locked>
    <div className="phone-lock-menu"><PhoneIconButton label={navigation("menu")} className="phone-menu-trigger" data-phone-menu
      aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls={menuId} onClick={onOpenMenu}><List aria-hidden="true" /></PhoneIconButton></div>
    <HeartPulse aria-hidden="true" /><h1>{t("locked")}</h1><p>{name}</p>
    <button type="button" className="phone-qr-button" onClick={onEmergency} data-lock-emergency>{t("emergencyCard")}</button>
    <button type="button" className="phone-qr-button phone-qr-secondary" onClick={onUnlock} data-phone-unlock>{t("unlock")}</button>
  </section>;
}
