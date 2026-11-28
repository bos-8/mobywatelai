"use client";

import { useEffect, useRef, useState } from "react";
import { Card, type CardProps } from "@/ui/basic/card";

/** Holding reveals the card without navigating; releasing restores the stack. */
export function PhoneDocumentCard(props: CardProps) {
  const [revealed, setRevealed] = useState(false);
  const press = useRef<{ id: number; x: number; y: number; activated: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClick = useRef(false);
  const finish = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    if (press.current?.activated) suppressClick.current = true;
    press.current = null;
    setRevealed(false);
  };
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, []);
  return <Card {...props} data-card-revealed={revealed}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      finish(); suppressClick.current = false;
      event.currentTarget.setPointerCapture(event.pointerId);
      const current = { id: event.pointerId, x: event.clientX, y: event.clientY, activated: false };
      press.current = current;
      timer.current = setTimeout(() => {
        if (press.current !== current) return;
        current.activated = true; setRevealed(true);
      }, 450);
    }}
    onPointerMove={event => {
      const current = press.current;
      if (current && current.id === event.pointerId && !current.activated && Math.hypot(event.clientX - current.x, event.clientY - current.y) > 12) {
        suppressClick.current = true; finish();
      }
    }}
    onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} onBlur={finish}
    onContextMenu={event => event.preventDefault()}
    onKeyDown={event => { if (event.key === "Escape") finish(); }}
    onClick={event => {
      if (suppressClick.current && event.detail !== 0) { suppressClick.current = false; return; }
      suppressClick.current = false; props.onClick?.(event);
    }} />;
}
