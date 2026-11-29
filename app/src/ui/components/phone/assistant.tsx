"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { ChatDots, CreditCard2Front, Grid, Palette, Search } from "react-bootstrap-icons";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { SERVICE_SECTIONS, type ServiceId } from "@/schema/services";
import { normalizePhoneSearch, searchPhoneItems } from "@/schema/phone-search";
import { useTheme } from "../theme-provider";
import { PhoneActionRow } from "./action-row";
import "./assistant.css";

function ThemeProposal({ requested }: { requested: "dark" | "light" | null }) {
  const t = useTranslations("home.phone.unifiedSearch"), { theme, ready, selectTheme } = useTheme();
  const [target] = useState<"dark" | "light">(() => requested ?? (theme === "dark" ? "light" : "dark"));
  const [status, setStatus] = useState<"pending" | "done" | "cancelled">("pending");
  return <section className="phone-assistant-tool" data-theme-proposal aria-label={t("themeAction")}>
    <h3><Palette aria-hidden="true" />{t("themeAction")}</h3>
    {status === "pending" ? <><p>{t(target === "dark" ? "confirmDark" : "confirmLight")}</p><div>
      <button type="button" data-theme-confirm disabled={!ready} onClick={() => { selectTheme(target); setStatus("done"); }}>{t("confirm")}</button>
      <button type="button" data-theme-cancel onClick={() => setStatus("cancelled")}>{t("cancel")}</button>
    </div></> : <p role="status">{t(status === "done" ? "themeChanged" : "cancelled")}</p>}
  </section>;
}

export function PhoneAssistant({ persona, query, submitted, onQuery, onAsk, onDocument, onService }: {
  persona: DemoPersona; query: string; submitted: boolean; onQuery: (query: string) => void; onAsk: (query: string) => void;
  onDocument: (kind: DemoDocumentKind) => void; onService: (id: ServiceId) => void;
}) {
  const t = useTranslations("home.phone"), search = useTranslations("home.phone.unifiedSearch"), id = useId();
  const documents = searchPhoneItems(query, persona.documents.map(kind => ({ kind, label: t(kind === "driving" && persona.id === "A02" ? "temporaryDriving" : `cards.${kind}`) })));
  const services = searchPhoneItems(query, SERVICE_SECTIONS.flatMap(group => group.services.map(service => ({ service, label: t(`serviceCatalog.items.${service}`), keywords: t(`serviceCatalog.sections.${group.id}`) }))));
  const normalized = normalizePhoneSearch(query), themeQuery = normalized.includes(normalizePhoneSearch(search("themeKeyword")));
  return <section className="phone-section-page phone-unified-search" data-phone-assistant aria-label={search("entry")}>
    <p className="phone-search-lead">{search("entry")}</p>
    {!query.trim() ? <><p className="phone-search-hint">{search("intro")}</p><div className="phone-search-examples">
      {(["documentExample", "peselExample", "themeExample"] as const).map(key => <button type="button" key={key} data-search-example={key} onClick={() => onQuery(search(key))}>{search(key)}</button>)}
    </div></> : <section aria-labelledby={`${id}-results`} data-search-results>
      <h2 id={`${id}-results`}><Search aria-hidden="true" />{search("results")}</h2>
      <p className="phone-search-hint" role="status">{search("resultCount", { count: documents.length + services.length })}</p>
      {documents.length > 0 && <section className="phone-search-group"><h3>{t("documents")}</h3>{documents.map(item => <PhoneActionRow key={item.kind} data-search-document={item.kind} icon={<CreditCard2Front />} onClick={() => onDocument(item.kind)}>{item.label}</PhoneActionRow>)}</section>}
      {services.length > 0 && <section className="phone-search-group"><h3>{t("bottomNav.services")}</h3>{services.map(item => <PhoneActionRow key={item.service} data-search-service={item.service} icon={<Grid />} onClick={() => onService(item.service)}>{item.label}</PhoneActionRow>)}</section>}
    </section>}
    {themeQuery && <ThemeProposal key={query} requested={normalized.includes(normalizePhoneSearch(search("darkKeyword"))) ? "dark" : normalized.includes(normalizePhoneSearch(search("lightKeyword"))) ? "light" : null} />}
    <section className="phone-assistant-answer" aria-labelledby={`${id}-bielik`} data-assistant-answer>
      <h2 id={`${id}-bielik`}><ChatDots aria-hidden="true" />Bielik</h2>
      <p className="phone-search-hint" role={submitted ? "status" : undefined}>{search("aiUnavailable")}</p>
      {query.trim() && !themeQuery && <button type="button" className="phone-qr-button" data-ask-bielik disabled={submitted} onClick={() => onAsk(query)}>{search(submitted ? "requestPending" : "ask")}</button>}
    </section>
  </section>;
}
