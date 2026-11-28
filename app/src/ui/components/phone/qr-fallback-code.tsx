"use client";

import { useTranslations } from "next-intl";
import { createQrFallback } from "@/schema/qr";
import "./qr-fallback-code.css";

export function QrFallbackCode({ value, now }: { value: string; now?: number }) {
  const t = useTranslations("home.qr");
  const code = createQrFallback(value, now);
  return <div className="phone-qr-fallback" data-qr-fallback>
    <span>{t("fallbackCode")}</span>
    <strong dir="ltr">{code.slice(0, 4)} {code.slice(4)}</strong>
  </div>;
}
