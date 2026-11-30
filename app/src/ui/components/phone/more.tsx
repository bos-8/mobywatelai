"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import { Bell, BoxArrowRight, ClockHistory, Fingerprint, Headset, HouseDoor, InfoCircle, Key, Lightbulb, Palette, Passport, PatchCheck, PersonVcard, Star, Translate, XCircle } from "react-bootstrap-icons";
import { PHONE_MORE_SECTIONS, type PhoneMoreItem } from "@/schema/phone-more";
import { PhoneActionRow } from "./action-row";
import "./more.css";

const icons: Record<PhoneMoreItem, typeof PersonVcard> = {
  contact: PersonVcard, residence: HouseDoor, passport: Passport,
  password: Key, biometrics: Fingerprint, notifications: Bell, appearance: Palette, language: Translate, certificates: PatchCheck,
  activity: ClockHistory, about: InfoCircle, support: Headset, rating: Star, idea: Lightbulb, deactivate: XCircle,
};

export function PhoneMore({ onSelect, onAction }: { onSelect: (item: PhoneMoreItem) => void; onAction: (title: string) => void }) {
  const t = useTranslations("home.phone.more"), id = useId();
  return <section className="phone-section-page phone-more" data-phone-more aria-label={t("title")}>
    {PHONE_MORE_SECTIONS.map(section => <section key={section.id} className="phone-more-group" data-more-section={section.id} aria-labelledby={`${id}-${section.id}`}>
      <h2 id={`${id}-${section.id}`}>{t(`sections.${section.id}`)}</h2>
      <div className="phone-more-list">{section.items.map(item => {
        const Icon = icons[item], label = t(`items.${item}`);
        return <PhoneActionRow key={item} data-more-item={item} icon={<Icon />} onClick={() => onSelect(item)}>{label}</PhoneActionRow>;
      })}</div>
    </section>)}
    <PhoneActionRow className="phone-more-logout" data-phone-logout icon={<BoxArrowRight />} onClick={() => onAction(t("logout"))}>{t("logout")}</PhoneActionRow>
  </section>;
}
