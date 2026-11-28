"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { parseQrFallback } from "@/schema/qr";

export function QrManualEntry({ onDecoded, onBegin }: { onDecoded: (value: string) => void; onBegin: () => void }) {
  const t = useTranslations("home.qr");
  const id = useId(), inputs = useRef<(HTMLInputElement | null)[]>([]);
  const [digits, setDigits] = useState<string[]>(Array(8).fill(""));
  const [invalid, setInvalid] = useState(false);
  useEffect(() => { inputs.current[0]?.focus(); }, []);
  const fill = (index: number, value: string) => {
    const numbers = value.replace(/\D/g, "").slice(0, 8);
    if (!numbers) return;
    const start = numbers.length === 8 ? 0 : index;
    setDigits(current => {
      const next = [...current];
      for (let offset = 0; offset < numbers.length && start + offset < 8; offset++) next[start + offset] = numbers[offset];
      return next;
    });
    setInvalid(false);
    inputs.current[Math.min(start + numbers.length, 7)]?.focus();
  };
  return <form className="phone-qr-manual" data-qr-manual-screen onSubmit={event => {
    event.preventDefault(); onBegin();
    const decoded = parseQrFallback(digits.join(""));
    setInvalid(!decoded);
    if (decoded) onDecoded(decoded);
  }}>
    <fieldset className="phone-qr-digits">
      <legend>{t("fallbackCode")}</legend>
      <div dir="ltr">{digits.map((digit, index) => <input key={index} ref={element => { inputs.current[index] = element; }}
        type="text" inputMode="numeric" autoComplete="off" spellCheck={false} maxLength={8} value={digit}
        aria-label={t("digitLabel", { number: index + 1 })} aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined}
        onFocus={event => event.currentTarget.select()}
        onChange={event => {
          if (event.target.value) fill(index, event.target.value);
          else { setDigits(current => current.map((value, position) => position === index ? "" : value)); setInvalid(false); }
        }}
        onPaste={event => { event.preventDefault(); fill(index, event.clipboardData.getData("text")); }}
        onKeyDown={event => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault(); inputs.current[Math.max(0, Math.min(7, index + (event.key === "ArrowLeft" ? -1 : 1)))]?.focus();
          } else if (event.key === "Backspace" && !digit && index > 0) {
            event.preventDefault(); setDigits(current => current.map((value, position) => position === index - 1 ? "" : value));
            setInvalid(false); inputs.current[index - 1]?.focus();
          }
        }} data-qr-manual-input data-qr-digit={index} />)}</div>
    </fieldset>
    <button type="submit" className="phone-qr-button" data-qr-manual-submit>{t("manualRead")}</button>
    {invalid && <p id={`${id}-error`} role="alert" className="phone-qr-error">{t("errors.manualInvalid")}</p>}
  </form>;
}
