"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { BatteryFull, Lock, Reception4, Unlock, Wifi } from "react-bootstrap-icons";

export function PhoneStatusBar({ locked, onToggleLock }: { locked: boolean; onToggleLock: () => void }) {
  const t = useTranslations("home.qr");
  const clock = useRef<HTMLTimeElement>(null);
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const update = () => {
      if (!clock.current) return;
      const time = formatter.format(new Date());
      clock.current.textContent = time;
      clock.current.dateTime = time;
    };
    update();
    const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); };
  }, []);

  return <div className="phone-status">
    <span className="phone-status-time" aria-hidden="true"><time ref={clock}>--:--</time><span className="phone-status-demo"><span className="phone-status-dot">•</span> DEMO</span></span>
    <span className="phone-status-icons">
      <button type="button" className="phone-status-lock" data-status-phone-lock data-lock-state={locked ? "locked" : "unlocked"}
        aria-label={t(locked ? "unlock" : "lock")} title={t(locked ? "unlock" : "lock")} onClick={onToggleLock}>
        {locked ? <Lock aria-hidden="true" /> : <Unlock aria-hidden="true" />}
      </button>
      <span className="phone-status-signals" aria-hidden="true"><Reception4 /><Wifi /><BatteryFull /></span>
    </span>
  </div>;
}
