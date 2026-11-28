"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import type { DemoDocumentKind, DemoPersonaId } from "@/schema/demo-personas";
import { createDocumentQr, getQrWindow } from "@/schema/qr";
import { QrFallbackCode } from "./qr-fallback-code";

/** Both representations use one clock snapshot, including after resuming a background tab. */
export function RotatingQrCode({ kind, personaId, description, size = 208, locked = false }: {
  kind: DemoDocumentKind; personaId: DemoPersonaId; description: string; size?: number; locked?: boolean;
}) {
  const t = useTranslations("home.qr");
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 250);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); window.removeEventListener("pageshow", update); };
  }, []);
  if (now === null) return <p role="status">{t("generating")}</p>;
  const value = createDocumentQr(kind, personaId, now);
  const { expiresAt } = getQrWindow(now);
  const remaining = Math.ceil((expiresAt - now) / 1000);
  const countdown = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  return <>
    <QRCodeSVG value={value} size={size} marginSize={4} level="M" role="img" title={description} aria-label={description} data-lock-qr={locked || undefined} />
    <QrFallbackCode value={value} now={now} />
    <p className="phone-qr-expiry">{t("validFor")} <time data-qr-countdown data-qr-expires-at={expiresAt}>{countdown}</time></p>
  </>;
}
