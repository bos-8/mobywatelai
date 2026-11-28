"use client";

import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ArrowUp, Bell, Calendar3, CarFront, ChatDots, ChevronRight, CreditCard2Front, Envelope, List, Person, QrCodeScan, ShieldCheck, X } from "react-bootstrap-icons";

const documents = [
  { id: "identity", icon: CreditCard2Front },
  { id: "driving", icon: CreditCard2Front },
  { id: "vehicle", icon: CarFront },
] as const;
type Notice = { title: string; description: string };

export function PhoneScreen({ onOpenMenu, menuOpen, menuId }: { onOpenMenu: () => void; menuOpen: boolean; menuId: string }) {
  const t = useTranslations("home.phone");
  const navigation = useTranslations("common.navigation");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [message, setMessage] = useState("");
  const noticeClose = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const show = (title: string, description = t("demoDescription")) => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setNotice({ title, description });
    requestAnimationFrame(() => noticeClose.current?.focus());
  };
  const close = () => { setNotice(null); previousFocus.current?.focus(); };
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) return;
    show(t("assistant"), t("assistantUnavailable"));
  }

  return <div className="phone-app" data-phone-app>
    <div className="phone-app-content" inert={notice !== null}>
      <header className="phone-app-header">
        <span className="phone-app-mark" aria-hidden="true"><ShieldCheck /></span>
        <span className="phone-demo-label">{t("demo")}</span>
        <div className="phone-app-actions">
          <button type="button" className="phone-icon" aria-label={t("scan")} onClick={() => show(t("scan"))}><QrCodeScan aria-hidden="true" /></button>
          <button type="button" className="phone-icon" aria-label={t("inbox")} onClick={() => show(t("inbox"))}><Envelope aria-hidden="true" /><span className="phone-notification-dot" /></button>
          <button type="button" className="phone-icon" aria-label={t("notifications")} onClick={() => show(t("notifications"))}><Bell aria-hidden="true" /></button>
          <button type="button" className="phone-icon phone-menu-trigger" data-phone-menu aria-label={navigation("menu")}
            aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls={menuId} onClick={onOpenMenu}><List aria-hidden="true" /></button>
        </div>
      </header>
      <div className="phone-app-scroll">
        <div className="phone-heading"><h1>{t("documents")}</h1><span>{t("documentCount")}</span></div>
        <div className="phone-documents" aria-label={t("documents")}>
          {documents.map(({ id, icon: Icon }, index) => <button key={id} type="button" className={`phone-document phone-document-${id}`} data-phone-document={id}
            onClick={() => show(t(`cards.${id}`))} style={{ zIndex: index + 1 }}>
            <span className="phone-document-title"><Icon aria-hidden="true" />{t(`cards.${id}`)}<ChevronRight aria-hidden="true" /></span>
            {id === "vehicle" ? <span className="phone-vehicle-content"><CarFront aria-hidden="true" /><span>{t("vehicleLabel")}</span></span>
              : id === "identity" ? <span className="phone-identity-content"><span className="phone-avatar"><Person aria-hidden="true" /></span><span><strong>{t("holder")}</strong><small>{t("sampleData")}</small></span></span> : <span className="phone-driving-category">B</span>}
            <span className="phone-document-demo">{t("sampleData")}</span>
          </button>)}
        </div>
        <section className="phone-reminders" aria-labelledby="phone-reminders-title">
          <div className="phone-section-heading"><h2 id="phone-reminders-title">{t("reminders")}</h2><span>2</span></div>
          <div className="phone-reminder-list">
            <button type="button" className="phone-reminder" onClick={() => show(t("reminderOne"))}><Calendar3 aria-hidden="true" /><strong>{t("reminderOne")}</strong><small>{t("reminderOneDate")}</small></button>
            <button type="button" className="phone-reminder" onClick={() => show(t("reminderTwo"))}><CarFront aria-hidden="true" /><strong>{t("reminderTwo")}</strong><small>{t("reminderTwoDate")}</small></button>
          </div>
        </section>
        <p className="phone-hint"><ChatDots aria-hidden="true" />{t("hint")}</p>
      </div>
      <form className="phone-composer" onSubmit={submit}>
        <label htmlFor="phone-prompt" className="sr-only">{t("message")}</label>
        <div className="phone-composer-bar"><ChatDots aria-hidden="true" /><input id="phone-prompt" value={message} onChange={event => setMessage(event.target.value)} placeholder={t("placeholder")} enterKeyHint="send" autoComplete="off" maxLength={2000} />
          <button type="submit" aria-label={t("send")} disabled={!message.trim()}><ArrowUp aria-hidden="true" /></button></div>
      </form>
    </div>
    {notice && <div className="phone-notice-backdrop" onClick={close}>
      <section role="dialog" aria-labelledby="phone-notice-title" aria-describedby="phone-notice-description" className="phone-notice" onClick={event => event.stopPropagation()}
        onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); close(); } }}>
        <button ref={noticeClose} type="button" className="phone-icon" aria-label={t("close")} onClick={close}><X aria-hidden="true" /></button>
        <span className="phone-notice-icon"><ShieldCheck aria-hidden="true" /></span><h2 id="phone-notice-title">{notice.title}</h2><p id="phone-notice-description">{notice.description}</p>
      </section>
    </div>}
  </div>;
}
