"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { PhoneStatusBar } from "./phone/status-bar";
import { PhoneHomeGesture } from "./phone/home-gesture";
import "./phone-preview.css";

// The reference mockup's logical screen is 390 × 844; the bezel adds 8px per side.
const deviceWidth = 406, deviceHeight = 860;

export function PhonePreview({ children, locked, onToggleLock, onHome }: { children: ReactNode; locked: boolean; onToggleLock: () => void; onHome: () => void }) {
  const preview = useRef<HTMLDivElement>(null);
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
        <PhoneStatusBar locked={locked} onToggleLock={onToggleLock} />
        <div className="phone-camera" aria-hidden="true" />
        {children}
        <PhoneHomeGesture onHome={onHome} />
      </div>
    </div>
  </div>;
}
