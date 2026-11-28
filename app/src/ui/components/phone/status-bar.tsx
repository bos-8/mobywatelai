"use client";

import { useEffect, useRef } from "react";
import { BatteryFull, Reception4, Wifi } from "react-bootstrap-icons";

export function PhoneStatusBar() {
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

  return <div className="phone-status" aria-hidden="true">
    <span className="phone-status-time"><time ref={clock}>--:--</time><span className="phone-status-demo"><span className="phone-status-dot">•</span> DEMO</span></span>
    <span className="phone-status-icons"><Reception4 /><Wifi /><BatteryFull /></span>
  </div>;
}
