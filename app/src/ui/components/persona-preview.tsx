"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { X } from "react-bootstrap-icons";
import type { DemoPersona } from "@/schema/demo-personas";

export type PersonaPreviewState = { persona: DemoPersona; anchor: HTMLElement; pinned: boolean; host: HTMLElement | null };

export function PersonaPreview({ id, preview, fallback, onClose, onEnter, onLeave }: {
  id: string; preview: PersonaPreviewState | null; fallback: DemoPersona;
  onClose: (restoreFocus?: boolean) => void; onEnter: () => void; onLeave: () => void;
}) {
  const t = useTranslations("home.personas");
  const bubble = useRef<HTMLDivElement>(null);
  const person = preview?.persona ?? fallback;
  const [firstName, ...surname] = person.name.split(" ");

  useLayoutEffect(() => {
    const element = bubble.current;
    if (!element || !preview) return;
    element.showPopover();
    const position = () => {
      const anchor = preview.anchor.getBoundingClientRect(), box = element.getBoundingClientRect();
      const gap = 12, edge = 8;
      const left = anchor.left - box.width - gap >= edge ? anchor.left - box.width - gap
        : anchor.right + gap + box.width <= window.innerWidth - edge ? anchor.right + gap
        : Math.max(edge, Math.min(anchor.left, window.innerWidth - box.width - edge));
      const beside = anchor.left - box.width - gap >= edge || anchor.right + gap + box.width <= window.innerWidth - edge;
      const desiredTop = beside ? anchor.top + anchor.height / 2 - box.height / 2
        : anchor.bottom + gap + box.height <= window.innerHeight - edge ? anchor.bottom + gap : anchor.top - box.height - gap;
      Object.assign(element.style, { left: `${left}px`, top: `${Math.max(edge, Math.min(desiredTop, window.innerHeight - box.height - edge))}px`, visibility: "visible" });
    };
    position();
    if (preview.pinned) element.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    const observer = new ResizeObserver(position);
    observer.observe(element);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      if (element.matches(":popover-open")) element.hidePopover();
    };
  }, [preview]);

  useEffect(() => {
    if (!preview) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault(); event.stopImmediatePropagation(); onClose(true);
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !bubble.current?.contains(event.target) && !preview.anchor.contains(event.target)) onClose();
    };
    window.addEventListener("keydown", escape, true);
    document.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("keydown", escape, true); document.removeEventListener("pointerdown", outside); };
  }, [preview, onClose]);

  return <div ref={bubble} id={id} popover="manual" role={preview?.pinned ? "dialog" : "tooltip"} tabIndex={preview?.pinned ? -1 : undefined}
    aria-label={preview?.pinned ? t("personDetails", { name: person.name }) : undefined}
    className="persona-preview" data-persona-preview={preview?.persona.id} style={{ visibility: "hidden" }}
    onPointerEnter={onEnter} onPointerLeave={onLeave}>
    <div className="persona-preview-heading">
      <Image src={person.portrait} width={256} height={336} sizes="48px" alt="" />
      <strong>{person.name}</strong>
      {preview?.pinned && <button type="button" className="person-picker-icon" aria-label={t("closeDetails")} onClick={() => onClose(true)}><X aria-hidden="true" /></button>}
    </div>
    <table><caption className="sr-only">{t("personDetails", { name: person.name })}</caption><tbody>
      <tr><th scope="row">{t("fields.firstName")}</th><td>{firstName}</td></tr>
      <tr><th scope="row">{t("fields.lastName")}</th><td>{surname.join(" ")}</td></tr>
      <tr><th scope="row">{t("fields.age")}</th><td>{t("age", { age: person.age })}</td></tr>
      <tr><th scope="row">{t("fields.description")}</th><td>{t(`summaries.${person.id}`)}</td></tr>
    </tbody></table>
  </div>;
}
