"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";

export function PhoneHomeGesture({ onHome }: { onHome: () => void }) {
  const t = useTranslations("common.navigation");
  const start = useRef<{ id: number; x: number; y: number; time: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  return <><span className="phone-home-demo phone-home-demo-left" aria-hidden="true">DEMO</span><button type="button" className="phone-gesture" data-phone-home data-dragging={dragging}
    aria-label={t("home")} title={t("home")}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() };
      setDragging(true);
    }}
    onPointerUp={event => {
      const initial = start.current;
      start.current = null; setDragging(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      if (!initial || initial.id !== event.pointerId) return;
      const upward = initial.y - event.clientY;
      if (performance.now() - initial.time >= 350 && upward >= 36 && upward > Math.abs(event.clientX - initial.x)) onHome();
    }}
    onPointerCancel={() => { start.current = null; setDragging(false); }}
    onLostPointerCapture={() => { start.current = null; setDragging(false); }}
    onClick={event => { if (event.detail === 0) onHome(); }} /><span className="phone-home-demo phone-home-demo-right" aria-hidden="true">DEMO</span></>;
}
