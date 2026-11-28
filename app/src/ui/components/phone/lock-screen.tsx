"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Fingerprint, List, Lock } from "react-bootstrap-icons";
import { QRCodeSVG } from "qrcode.react";
import type { DemoPersona } from "@/schema/demo-personas";
import { getEmergencyCard, getPublicEmergencyContact } from "@/schema/emergency-cards";
import { createPersonQr } from "@/schema/qr";
import { getDemoWallpaper } from "@/schema/demo-wallpapers";
import type { PhoneMenuProps } from "./header";
import { PhoneIconButton } from "./icon-button";
import "./lock-screen.css";

export function PhoneLockScreen({ persona, onUnlock, onOpenMenu, menuOpen, menuId }: PhoneMenuProps & { persona: DemoPersona; onUnlock: () => void }) {
  const t = useTranslations("home.qr"), navigation = useTranslations("common.navigation"), locale = useLocale();
  const [now, setNow] = useState<Date | null>(null), [expanded, setExpanded] = useState(false);
  const contentId = useId();
  useEffect(() => {
    const update = () => setNow(new Date());
    update(); const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); };
  }, []);
  const parts = persona.name.trim().split(/\s+/);
  const shortName = `${parts[0]} ${Array.from(parts.at(-1) || "")[0] || ""}.`;
  const available = Boolean(getEmergencyCard(persona.id)?.sharingEnabled || getPublicEmergencyContact(persona.id));
  return <section className="phone-lock-screen" aria-label={t("locked")} data-phone-locked data-lock-wallpaper={getDemoWallpaper(persona.id)}>
    <div className="phone-lock-menu"><PhoneIconButton label={navigation("menu")} className="phone-menu-trigger" data-phone-menu
      aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls={menuId} onClick={onOpenMenu}><List aria-hidden="true" /></PhoneIconButton></div>
    <div className="phone-lock-clock"><Lock aria-hidden="true" />
      <time dateTime={now?.toISOString()} data-lock-clock>{now ? new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now) : "--:--"}</time>
      <p>{now ? new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(now) : "\u00a0"}</p>
    </div>
    <div className="phone-lock-notification" data-lock-notification data-expanded={expanded}>
      <button type="button" className="phone-lock-notification-toggle" aria-expanded={expanded} aria-controls={contentId}
        onClick={() => setExpanded(value => !value)} data-lock-emergency>
        <Image src="/demo/icon-mobywatel.svg" width={32} height={32} alt="" />
        <span><strong>mObywatel</strong><span>{t("emergencyCard")}</span></span><ChevronDown aria-hidden="true" />
      </button>
      <div className="phone-lock-notification-reveal" id={contentId} inert={!expanded} aria-hidden={!expanded}>
        <div><div className="phone-lock-notification-body">
          <p className="phone-lock-name" data-lock-name>{shortName}</p>
          {available ? <QRCodeSVG value={createPersonQr("emergency", persona.id)} size={192} marginSize={4} level="M"
            role="img" title={t("qrDescription", { name: shortName })} aria-label={t("qrDescription", { name: shortName })} data-lock-qr />
            : <p className="phone-lock-sharing-off" data-qr-sharing-off>{t("sharingOff")}</p>}
        </div></div>
      </div>
    </div>
    <div className="phone-lock-unlock"><button type="button" aria-label={t("unlock")} title={t("unlock")} onClick={onUnlock} data-phone-unlock><Fingerprint aria-hidden="true" /></button><span>{t("unlock")}</span></div>
  </section>;
}
