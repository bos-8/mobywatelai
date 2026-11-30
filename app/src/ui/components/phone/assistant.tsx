"use client";

import { useEffect, useId, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import { ArrowReturnRight, Calendar3, CreditCard2Front, Gear, Grid, Search, Telephone } from "react-bootstrap-icons";
import { BielkiMark, BielkiEngraving } from "@/ui/basic/bielki-mark";
import { Link } from "@/i18n/navigation";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { SERVICE_SECTIONS, type ServiceId } from "@/schema/services";
import { searchPhoneItems } from "@/schema/phone-search";
import { needsSafetyNotice } from "@/schema/assistant";
import { PHONE_MORE_ITEMS, type PhoneMoreItem } from "@/schema/phone-more";
import { PhoneActionRow } from "./action-row";
import type { PhoneAssistantController } from "./use-assistant";
import "./assistant.css";
import { PhoneSafetyNotice } from "./safety-notice";

function AssistantText({ text }: { text: string }) {
  // A deliberately small formatter: React escapes all content; no HTML/links.
  return text.split(/(\*\*[^*\n]+\*\*)/g).map((part, index) => part.startsWith("**") && part.endsWith("**")
    ? <strong key={index}>{part.slice(2, -2)}</strong> : part);
}

export function PhoneAssistant({ persona, query, exampleTitle, assistant, onQuery, onAsk, onDocument, onService, onSetting, onContext }: {
  persona: DemoPersona; query: string; assistant: PhoneAssistantController; onQuery: (query: string) => void; onAsk: (query: string) => void;
  onDocument: (kind: DemoDocumentKind, focusContact?: boolean) => void; onService: (id: ServiceId) => void;
  onSetting: (item: PhoneMoreItem) => void;
  onContext: (path: string, focus?: "healthCompletion") => void;
  exampleTitle?: string;
}) {
  const t = useTranslations("home.phone"), search = useTranslations("home.phone.unifiedSearch"), chat = useTranslations("home.phone.chat"), id = useId();
  const locale = useLocale();
  const tail = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const { state, busy, error, progress } = assistant;
  useEffect(() => { if (!busy && state.pending?.prompt) confirmButton.current?.focus({ preventScroll: true }); }, [busy, state.pending?.id, state.pending?.prompt]);
  const lastMessage = state.messages.at(-1)?.text;
  useEffect(() => {
    const scroll = tail.current?.closest(".phone-app-scroll");
    const update = () => { if (scroll) nearBottom.current = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 180; };
    scroll?.addEventListener("scroll", update, { passive: true });
    return () => scroll?.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    if (!nearBottom.current) return;
    const frame = requestAnimationFrame(() => { const scroll = tail.current?.closest(".phone-app-scroll"); if (nearBottom.current && scroll) scroll.scrollTo({ top: scroll.scrollHeight }); });
    return () => cancelAnimationFrame(frame);
  }, [lastMessage, busy, state.pending]);
  const documents = searchPhoneItems(query, persona.documents.map(kind => ({ kind, label: t(kind === "driving" && persona.id === "A02" ? "temporaryDriving" : `cards.${kind}`) })));
  const services = searchPhoneItems(query, SERVICE_SECTIONS.flatMap(group => group.services.map(service => ({ service, label: t(`serviceCatalog.items.${service}`), keywords: t(`serviceCatalog.sections.${group.id}`) }))));
  const settingsIndex = PHONE_MORE_ITEMS.map(setting => ({ setting, label: t(`more.items.${setting}`), keywords: t(`more.panels.descriptions.${setting}`) }));
  const settings = searchPhoneItems(query, settingsIndex);
  const safety = needsSafetyNotice(query) || state.messages.some(message => message.urgent || message.role === "user" && needsSafetyNotice(message.text));
  const pending = state.pending;
  const lastUserIndex = state.messages.reduce((last, message, index) => message.role === "user" ? index : last, -1);
  return <section className="phone-section-page phone-unified-search" data-phone-assistant aria-label={search("entry")}>
    <BielkiEngraving id={`${id.replace(/[^a-zA-Z0-9_-]/g, "")}-background`} className="phone-bielki-watermark" />
    {!state.messages.length && <p className="phone-search-lead">{exampleTitle || search("entry")}</p>}
    {!query.trim() && !state.messages.length ? <><p className="phone-search-hint">{search("intro")}</p><div className="phone-search-examples">
      {(["documentExample", "peselExample", "themeExample"] as const).map(key => <button type="button" key={key} data-search-example={key} onClick={() => onQuery(search(key))}>{search(key)}</button>)}
      <button type="button" onClick={() => onQuery(chat("collisionExample"))}>{chat("collisionExample")}</button>
      <Link className="phone-scenarios-link" href="/projects/mbielki">{chat("scenariosLink")}</Link>
    </div></> : query.trim() && !state.messages.length && !exampleTitle ? <section aria-labelledby={`${id}-results`} data-search-results>
      <h2 id={`${id}-results`}><Search aria-hidden="true" />{search("results")}</h2>
      <p className="phone-search-hint" role="status">{search("resultCount", { count: documents.length + services.length + settings.length })}</p>
      {documents.length > 0 && <section className="phone-search-group"><h3>{t("documents")}</h3>{documents.map(item => <PhoneActionRow key={item.kind} data-search-document={item.kind} icon={<CreditCard2Front />} onClick={() => onDocument(item.kind)}>{item.label}</PhoneActionRow>)}</section>}
      {services.length > 0 && <section className="phone-search-group"><h3>{t("bottomNav.services")}</h3>{services.map(item => <PhoneActionRow key={item.service} data-search-service={item.service} icon={<Grid />} onClick={() => onService(item.service)}>{item.label}</PhoneActionRow>)}</section>}
      {settings.length > 0 && <section className="phone-search-group"><h3>{t("more.sections.settings")}</h3>{settings.map(item => <PhoneActionRow key={item.setting} data-chat-setting={item.setting} icon={<Gear />} onClick={() => onSetting(item.setting)}>{item.label}</PhoneActionRow>)}</section>}
    </section> : null}
    {safety && <PhoneSafetyNotice typing={!!query.trim()} />}
    <section className="phone-assistant-answer" aria-labelledby={`${id}-assistant`} data-assistant-answer aria-busy={busy}>
      <div className="phone-assistant-heading"><h2 id={`${id}-assistant`}><BielkiMark />{chat("title")}</h2>
      </div>
      {!state.messages.length && <p className="phone-search-hint">{chat("intro")}</p>}
      <div className="phone-assistant-messages" role="log" aria-label={chat("conversation")} aria-live="polite" aria-relevant="additions">
        {state.messages.map((message, index) => <div key={message.id} className="phone-assistant-entry" data-role={message.role}>
          <div className="phone-assistant-meta">{chat(message.role === "user" ? "you" : "title")}{message.createdAt && <time dateTime={new Date(message.createdAt).toISOString()}>{new Intl.DateTimeFormat(locale, {hour:"2-digit",minute:"2-digit"}).format(message.createdAt)}</time>}</div>
          {(message.text || message.searchQuery || message.setting || message.emergencyContact || message.navigation || message.resumeQuestion) && <div className="phone-assistant-message" data-role={message.role}>
            {message.text && <p data-streaming={busy && message.role === "assistant" && index === state.messages.length - 1}>{message.role === "assistant" ? <AssistantText text={message.text} /> : message.text}</p>}
            {message.searchQuery && <section data-chat-search><h3><Search aria-hidden="true" />{message.searchQuery}</h3>
              {searchPhoneItems(message.searchQuery, persona.documents.map(kind => ({kind,label:t(kind === "driving" && persona.id === "A02" ? "temporaryDriving" : `cards.${kind}`)}))).map(item => <PhoneActionRow key={item.kind} icon={<CreditCard2Front />} onClick={()=>onDocument(item.kind)}>{item.label}</PhoneActionRow>)}
              {searchPhoneItems(message.searchQuery, SERVICE_SECTIONS.flatMap(group => group.services.map(service=>({service,label:t(`serviceCatalog.items.${service}`)})))).map(item=><PhoneActionRow key={item.service} data-search-service={item.service} icon={<Grid />} onClick={()=>onService(item.service)}>{item.label}</PhoneActionRow>)}
              {searchPhoneItems(message.searchQuery, settingsIndex).map(item => <PhoneActionRow key={item.setting} data-chat-setting={item.setting} icon={<Gear />} onClick={() => onSetting(item.setting)}>{item.label}</PhoneActionRow>)}
              <p className="phone-search-hint">{search("results")}</p>
            </section>}
            {message.setting && <PhoneActionRow icon={<Gear />} data-chat-setting={message.setting} disabled={busy} onClick={() => onSetting(message.setting!)}>{t("more.panels.openSetting", { setting: t(`more.items.${message.setting}`) })}</PhoneActionRow>}
            {message.emergencyContact && <PhoneActionRow icon={<Telephone />} data-chat-emergency-contact data-search-document="medical" onClick={() => onDocument("medical", true)}>{chat("disorientation.showContact", { name: message.emergencyContact.name })}</PhoneActionRow>}
            {message.navigation && <PhoneActionRow icon={<ArrowReturnRight />} data-chat-context-path={message.navigation.path} disabled={busy} onClick={() => onContext(message.navigation!.path, message.navigation!.focus)}>{message.navigation.label}</PhoneActionRow>}
            {message.resumeQuestion && index > lastUserIndex && !pending && <PhoneActionRow icon={<ArrowReturnRight />} data-chat-resume disabled={busy || state.failed} onClick={() => onAsk(message.resumeQuestion!)}>{chat("context.resume")}</PhoneActionRow>}
          </div>}
          {message.choices && index > lastUserIndex && !pending && <div className="phone-assistant-choices">{message.choices.map(option=><button type="button" key={option} disabled={busy || state.failed} onClick={()=>onAsk(option)}>{option}</button>)}</div>}
        </div>)}

      </div>
      {pending && <section className="phone-assistant-tool" data-assistant-confirmation data-preference-proposal={pending.prompt} data-readability-proposal={pending.prompt === "readability" || undefined} aria-label={pending.promptCopy?.question}>
        {!pending.prompt && <h3>{chat(`actions.${pending.kind}`)}</h3>}
        {pending.promptCopy && state.messages.at(-1)?.text !== pending.promptCopy.question && <h3>{pending.promptCopy.question}</h3>}
        {pending.summary && <p>{pending.summary}</p>}
        {pending.reminder && <p>{chat("context.reminderHint")}</p>}
        {pending.preferences?.theme && <p>{chat("themeValue", { value: chat(`themes.${pending.preferences.theme}`) })}</p>}
        {pending.preferences?.contrast && pending.prompt !== "readability" && <p>{chat("contrastValue", { value: chat(`contrasts.${pending.preferences.contrast}`) })}</p>}
        <div><button ref={confirmButton} type="button" data-assistant-confirm disabled={busy} onClick={() => void assistant.confirm(pending.id, true)}>{pending.promptCopy?.yes ?? chat(pending.prompt === "readability" ? "readability.yes" : "confirm")}</button>
          <button type="button" data-assistant-cancel disabled={busy} onClick={() => void assistant.confirm(pending.id, false)}>{pending.promptCopy?.no ?? (pending.prompt === "readability" ? chat("readability.no") : search("cancel"))}</button></div>
      </section>}
      {state.receipts.at(-1) && !pending && <p className="phone-search-hint" role="status">{chat(state.receipts.at(-1)!.accepted ? "confirmed" : "cancelled")}</p>}
      {state.receipts.filter(receipt => receipt.accepted && receipt.reminder).map(receipt => <section key={receipt.id} className="phone-assistant-tool" data-chat-reminder-result={assistant.reminderResults[receipt.id]}>
        <p role="status">{chat(assistant.reminderResults[receipt.id] === "saved" ? "context.reminderSaved" : assistant.reminderResults[receipt.id] === "failed" ? "context.reminderFailed" : "context.reminderHint")}</p>
        <PhoneActionRow icon={<Calendar3 />} data-chat-calendar onClick={() => onContext("/calendar")}>{chat("context.openCalendar")}</PhoneActionRow>
      </section>)}
      {state.receipts.filter(receipt => receipt.accepted && receipt.kind === "reportDraft").map(receipt => <section className="phone-assistant-tool" key={receipt.id}>
        <h3>{chat("actions.reportDraft")}</h3><p>{receipt.summary}</p>
      </section>)}
      {busy && <p className="phone-assistant-thinking" data-assistant-progress={progress ?? "thinking"} role="status">{chat(progress === "collecting" ? "collecting" : "thinking")}</p>}
      {error && <div className="phone-assistant-error" role="alert"><p>{chat(["aws_session", "rate_limit", "assistant_not_configured", "confirmation_pending", "busy"].includes(error) ? `errors.${error}` : "errors.generic")}</p>
        <button type="button" onClick={() => { onQuery(""); void assistant.reset(); }}>{chat("reset")}</button></div>}
      {query.trim() && <button type="button" className="phone-qr-button" data-ask-assistant disabled={busy || !!pending || state.failed} onClick={() => onAsk(query)}>{search("ask")}</button>}
      <div ref={tail} />
    </section>
  </section>;
}
