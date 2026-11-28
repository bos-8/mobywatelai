"use client";

import { useTranslations } from "next-intl";
import { ChevronRight, QrCode, QrCodeScan } from "react-bootstrap-icons";

export function QrStart({ onScan, onShow }: { onScan: () => void; onShow: () => void }) {
  const t = useTranslations("home.qr");
  return <div className="phone-qr-start" data-qr-start>
    <p>{t("startDescription")}</p>
    <div className="phone-qr-start-actions">
      <button type="button" onClick={onScan} data-qr-start-scan><QrCodeScan aria-hidden="true" /><span>{t("scanCode")}</span><ChevronRight aria-hidden="true" /></button>
      <button type="button" onClick={onShow} data-qr-start-show><QrCode aria-hidden="true" /><span>{t("showCode")}</span><ChevronRight aria-hidden="true" /></button>
    </div>
  </div>;
}
