"use client";

import { useTranslations } from "next-intl";
import { QrCode, QrCodeScan } from "react-bootstrap-icons";
import { PhoneActionRow } from "./action-row";

export function QrStart({ onScan, onShow }: { onScan: () => void; onShow: () => void }) {
  const t = useTranslations("home.qr");
  return <div className="phone-qr-start" data-qr-start>
    <p>{t("startDescription")}</p>
    <div className="phone-qr-start-actions">
      <PhoneActionRow onClick={onScan} data-qr-start-scan icon={<QrCodeScan />}>{t("scanCode")}</PhoneActionRow>
      <PhoneActionRow onClick={onShow} data-qr-start-show icon={<QrCode />}>{t("showCode")}</PhoneActionRow>
    </div>
  </div>;
}
