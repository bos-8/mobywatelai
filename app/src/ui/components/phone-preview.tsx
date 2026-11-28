"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { BatteryFull, Reception4, Wifi } from "react-bootstrap-icons";

// The reference mockup's logical screen is 390 × 844; the bezel adds 8px per side.
const deviceWidth = 406, deviceHeight = 860;

export function PhonePreview({ children }: { children: ReactNode }) {
  const preview = useRef<HTMLDivElement>(null);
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
  useLayoutEffect(() => {
    const element = preview.current, stage = element?.parentElement;
    if (!element || !stage) return;
    const fit = () => {
      const scale = Math.max(0.1, Math.min(1, (stage.clientWidth - 48) / deviceWidth, (stage.clientHeight - 40) / deviceHeight));
      element.style.setProperty("--device-scale", String(scale));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return <div ref={preview} className="phone-preview" data-phone-preview>
    <div className="phone-device" data-phone-device>
      <div className="phone-screen" data-phone-screen>
        <div className="phone-status" aria-hidden="true">
          <span className="phone-status-time"><time ref={clock}>--:--</time><span className="phone-status-demo">• DEMO</span></span>
          <span className="phone-status-icons"><Reception4 /><Wifi /><BatteryFull /></span>
        </div>
        <div className="phone-camera" aria-hidden="true" />
        {children}
        <div className="phone-gesture" aria-hidden="true" />
      </div>
    </div>
  </div>;
}
