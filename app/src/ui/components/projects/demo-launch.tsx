"use client";

import { useSyncExternalStore } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ArrowUpRight, QrCode } from "react-bootstrap-icons";
import { createAppLaunchUrl } from "@/schema/app-launch-url";

const subscribe = () => () => {};
const getOrigin = () => window.location.origin;
const serverOrigin = () => null;

/** Scan with a phone's system camera to open a role; this is not a medical QR. */
export function DemoLaunch({ path, label, qrLabel, hint, compact = false }: {
  path: string; label: string; qrLabel: string; hint: string; compact?: boolean;
}) {
  const origin = useSyncExternalStore(subscribe, getOrigin, serverOrigin);
  const url = origin ? createAppLaunchUrl(path, origin) : null;
  const qr = <div className="project-qr-block">
    <div className="project-qr" data-project-qr={path} data-qr-target={url ?? undefined}>{url ? <QRCodeSVG value={url} size={160} level="M" marginSize={4} title={qrLabel} role="img" aria-label={qrLabel} /> : <span className="project-qr-placeholder" aria-hidden="true" />}</div>
    {url && <span className="project-qr-origin">{new URL(url).host}</span>}
    <p>{hint}</p>
  </div>;
  return <div className="project-launch">
    <a href={url ?? path} className="project-button" data-demo-link>{label}<ArrowUpRight aria-hidden="true" /></a>
    {compact ? <details className="project-qr-disclosure"><summary><QrCode aria-hidden="true" />{qrLabel}</summary>{qr}</details> : qr}
  </div>;
}
