"use client";

import { useId, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Bell, Envelope, InfoCircle, ChatDots } from "react-bootstrap-icons";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LANGUAGE_COOKIE_KEY, persistLanguage } from "@/cookies";
import { isAppLocale, LOCALE_META } from "@/schema/i18n";
import type { PhoneMoreItem } from "@/schema/phone-more";
import type { DemoPersona } from "@/schema/demo-personas";
import { getDemoContactDetails } from "@/schema/demo-contact-details";
import type { CommunicationView } from "@/schema/phone-communications";
import { useTheme } from "../theme-provider";
import { useContrast } from "../contrast-provider";
import { PhoneActionRow } from "./action-row";
import { useAssistantStyle } from "./use-assistant-style";
import "./more.css";

export function PhoneMoreDetail({ item, persona, onCommunication, onAssistant }: {
  item: PhoneMoreItem; persona: DemoPersona; onCommunication: (view: CommunicationView) => void; onAssistant: () => void;
}) {
  const t = useTranslations("home.phone.more"), id = useId();
  const context = useTranslations("home.phone.chat.context"), communication = useAssistantStyle(persona.id);
  const { theme, ready: themeReady, selectTheme } = useTheme();
  const { contrast, ready: contrastReady, selectContrast } = useContrast();
  const locale = useLocale(), router = useRouter(), pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const noData = t("panels.noData");
  const contact = getDemoContactDetails(persona.id);
  const rows: Partial<Record<PhoneMoreItem, readonly [string, string][]>> = {
    contact: [["name", persona.name], ["email", contact?.email ?? noData], ["phone", contact?.phone ?? noData]],
    residence: [["city", persona.city], ["address", noData]],
    passport: [["passportNumber", noData], ["passportValidity", noData]],
    password: [["account", t("panels.noAccount")]],
    biometrics: [["status", t("panels.notConfigured")]],
    certificates: [["status", t("panels.noCertificates")]],
    activity: [["profile", persona.name], ["history", t("panels.noHistory")]],
    about: [["app", "mObywatel.ai"], ["assistant", "Osobisty Bielki"], ["model", "Qwen"]],
    deactivate: [["account", t("panels.noAccount")]],
  };
  return <section className="phone-section-page phone-more-detail" data-more-detail={item} aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`}>{t(`items.${item}`)}</h2>
    <p className="phone-setting-intro">{t(`panels.descriptions.${item}`)}</p>
    {item === "appearance" && <div className="phone-setting-panel">
      <label className="phone-setting-field" htmlFor={`${id}-theme`}><strong>{t("panels.theme")}</strong>
        <select id={`${id}-theme`} data-setting-theme value={theme} disabled={!themeReady} onChange={event => {
          const value = event.target.value;
          if (value === "light" || value === "dark" || value === "system") selectTheme(value);
        }}>{(["system", "light", "dark"] as const).map(value => <option key={value} value={value}>{t(`panels.themes.${value}`)}</option>)}</select>
        <small>{t("panels.themeHint")}</small>
      </label>
      <label className="phone-setting-field" htmlFor={`${id}-contrast`}><strong>{t("panels.contrast")}</strong>
        <select id={`${id}-contrast`} data-setting-contrast value={contrast} disabled={!contrastReady} onChange={event => {
          if (event.target.value === "normal" || event.target.value === "high") selectContrast(event.target.value);
        }}>{(["normal", "high"] as const).map(value => <option key={value} value={value}>{t(`panels.contrasts.${value}`)}</option>)}</select>
        <small>{t("panels.contrastHint")}</small>
      </label>
    </div>}
    {item === "language" && <div className="phone-setting-panel"><label className="phone-setting-field" htmlFor={`${id}-language`}>
      <strong>{t("panels.language")}</strong>
      <select id={`${id}-language`} data-setting-language value={locale} disabled={pending} onChange={event => {
        const next = event.target.value;
        if (!isAppLocale(next) || next === locale) return;
        persistLanguage(next, LANGUAGE_COOKIE_KEY);
        startTransition(() => router.replace(`${pathname}${window.location.search}${window.location.hash}`, { locale: next, scroll: false }));
      }}>{LOCALE_META.map(language => <option key={language.code} value={language.code}>{language.label}</option>)}</select>
      <small>{t("panels.languageHint")}</small>
    </label><label className="phone-setting-field" htmlFor={`${id}-communication`}>
      <strong>{context("style")}</strong>
      <select id={`${id}-communication`} data-setting-communication value={communication.style} disabled={!communication.ready} onChange={event => {
        if (event.target.value === "standard" || event.target.value === "simple") communication.selectStyle(event.target.value);
      }}><option value="standard">{context("standard")}</option><option value="simple">{context("simple")}</option></select>
      <small>{context("styleHint")}</small>
    </label></div>}
    {rows[item] && <dl className="phone-setting-panel phone-setting-data">{rows[item]!.map(([label, value]) => <div key={label} data-contact-field={item === "contact" ? label : undefined}><dt>{t(`panels.fields.${label}`)}</dt><dd>{value}</dd></div>)}</dl>}
    {item === "notifications" && <div className="phone-more-list">
      <PhoneActionRow icon={<Bell />} data-setting-notifications onClick={() => onCommunication("notifications")}>{t("panels.openNotifications")}</PhoneActionRow>
      <PhoneActionRow icon={<Envelope />} data-setting-inbox onClick={() => onCommunication("inbox")}>{t("panels.openInbox")}</PhoneActionRow>
    </div>}
    <aside className="phone-setting-note"><InfoCircle aria-hidden="true" /><p>{t(`panels.notes.${item}`)}</p></aside>
    <PhoneActionRow icon={<ChatDots />} data-setting-assistant onClick={onAssistant}>{t("panels.askAssistant")}</PhoneActionRow>
  </section>;
}
