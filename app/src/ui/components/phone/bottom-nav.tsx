"use client";

import { useTranslations } from "next-intl";
import { CreditCard2Front, Grid, QrCodeScan, ThreeDots } from "react-bootstrap-icons";
import { SearchAssistantIcon } from "./search-assistant-icon";

export type PhoneTab = "documents" | "services" | "qr" | "ai" | "more";
const items = [
  { id: "documents", icon: CreditCard2Front }, { id: "services", icon: Grid },
  { id: "qr", icon: QrCodeScan }, { id: "ai", icon: SearchAssistantIcon }, { id: "more", icon: ThreeDots },
] as const;

export function PhoneBottomNav({ active, onSelect }: { active: PhoneTab | null; onSelect: (tab: PhoneTab) => void }) {
  const t = useTranslations("home.phone.bottomNav");
  return <nav className="phone-bottom-nav" aria-label={t("label")} data-phone-bottom-nav>
    {items.map(({ id, icon: Icon }) => <button key={id} type="button" data-phone-tab={id}
      aria-current={active === id ? "page" : undefined} onClick={() => onSelect(id)}>
      <span><Icon aria-hidden="true" /></span><span>{t(id)}</span>
    </button>)}
  </nav>;
}
