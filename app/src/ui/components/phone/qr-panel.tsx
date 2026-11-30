"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { QrCodeScan } from "react-bootstrap-icons";
import type { DemoDocumentKind, DemoPersona } from "@/schema/demo-personas";
import { getDemoDocumentDetails } from "@/schema/demo-document-details";
import { getEmergencyCard, getPublicEmergencyContact } from "@/schema/emergency-cards";
import type { QrMode } from "@/schema/qr";
import type { QrView } from "@/schema/phone-navigation";

import { PhoneSubpageHeader } from "./subpage-header";
import type { PhoneHeaderActionsProps } from "./header-actions";
import { QrCapture } from "./qr-capture";
import { QrResult } from "./qr-result";
import { RotatingQrCode } from "./rotating-qr-code";
import { QrManualEntry } from "./qr-manual-entry";
import { QrStart } from "./qr-start";
import { QrDocumentSelector } from "./qr-document-selector";
import "./qr.css";

export function PhoneQrPanel({ persona, initialMode: mode, documentKind, view, selectedOwnKind, onView: setView, onSelectOwn: setSelectedOwnKind, onClose, onHome, onScan, headerActions }: { persona: DemoPersona; initialMode: QrMode; documentKind?: DemoDocumentKind; view: QrView; selectedOwnKind: DemoDocumentKind; onView: (view: QrView) => void; onSelectOwn: (kind: DemoDocumentKind) => void; onClose: () => void; onHome: () => void; onScan?: (value: string | null) => void; headerActions: PhoneHeaderActionsProps }) {
  const t = useTranslations("home.qr");
  const phone = useTranslations("home.phone");
  const title = useId(), back = useRef<HTMLButtonElement>(null);
  const scroll = useRef<HTMLDivElement>(null), result = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState<string | null>(null);
  const manual = view === "manual";
  const ownView = mode === "scan" && view === "own";
  const effectiveDocumentKind = ownView ? selectedOwnKind : documentKind;
  const activeMode = ownView ? selectedOwnKind === "identity" ? "identity" : selectedOwnKind === "medical" ? "emergency" : "document" : mode;
  const received = activeMode === "scan" && value !== null;
  const receive = useCallback((decoded: string) => { setValue(decoded); onScan?.(decoded); }, [onScan]);
  const clear = useCallback(() => { setValue(null); onScan?.(null); }, [onScan]);
  useEffect(() => { if (!manual) back.current?.focus(); }, [view, manual]);
  useEffect(() => {
    if (value !== null) {
      scroll.current?.scrollTo({ top: 0 });
      result.current?.focus({ preventScroll: true });
    } else if (view === "scanner") scroll.current?.querySelector<HTMLButtonElement>("[data-qr-camera]")?.focus();
  }, [value, view]);
  const rescan = () => {
    if (manual) setView("scanner");
    else clear();
  };
  const goBack = () => {
    if (received) { rescan(); return; }
    clear();
    if (mode === "scan" && view !== "start") setView(manual ? "scanner" : "start");
    else onClose();
  };
  const sharingEnabled = getEmergencyCard(persona.id)?.sharingEnabled;
  const publicContact = getPublicEmergencyContact(persona.id);
  const availableDocuments = persona.documents.filter(kind => kind !== "medical" || sharingEnabled || publicContact);
  const documentLabel = activeMode === "document" && effectiveDocumentKind ? phone(effectiveDocumentKind === "driving" && persona.id === "A02" ? "temporaryDriving" : `cards.${effectiveDocumentKind}`) : t(activeMode === "scan" ? view === "scanner" ? "scanCode" : "title" : activeMode === "identity" ? "identityDocument" : "emergencyCard");
  const ownKind = activeMode === "scan" ? null : activeMode === "document"
    ? effectiveDocumentKind && getDemoDocumentDetails(persona.id, effectiveDocumentKind) ? effectiveDocumentKind : null
    : activeMode === "emergency" ? "medical" : "identity";
  return <section className="phone-qr-screen" aria-labelledby={title} data-phone-qr onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); goBack(); } }}>
    <PhoneSubpageHeader headerActions={headerActions} titleId={title} title={received ? t("receivedData") : manual ? t("manualEntry") : documentLabel} backLabel={t("back")} backRef={back} onBack={goBack} onHome={onHome} />
    <div ref={scroll} className={`phone-qr-scroll${received ? " phone-qr-scroll-result" : activeMode === "scan" && view === "scanner" ? " phone-qr-scroll-scanner" : !received && manual ? " phone-qr-scroll-manual" : ""}`}>
      {activeMode === "scan" ? received ? <div ref={result} tabIndex={-1} role="group" aria-labelledby={title} data-qr-received><QrResult value={value} reader={persona} /></div> : view === "start" ? <QrStart onScan={() => setView("scanner")} onShow={() => setView("own")} /> : <>
        {manual ? <QrManualEntry onDecoded={receive} onBegin={clear} />
          : <QrCapture onDecoded={receive} onBegin={clear} onManual={() => { clear(); setView("manual"); }} />}
      </> : activeMode === "emergency" && !sharingEnabled && !publicContact ? <p role="status" className="phone-qr-hint" data-qr-sharing-off>{t("sharingOff")}</p> : !ownKind ? <p role="alert">{t("errors.unsupported")}</p> : <div className="phone-qr-own" data-qr-own={activeMode} data-qr-document-kind={activeMode === "document" ? effectiveDocumentKind : undefined}>
        <h2>{documentLabel}</h2><p>{persona.name}</p>
        <RotatingQrCode kind={ownKind} personaId={persona.id} description={t("qrDescription", { name: persona.name })} />
        {ownView && <QrDocumentSelector persona={persona} available={availableDocuments} selected={selectedOwnKind} onSelect={kind => { if (availableDocuments.includes(kind)) setSelectedOwnKind(kind); }} />}
        <p className="phone-qr-hint">{t(activeMode === "document" ? "documentHint" : activeMode === "emergency" ? publicContact ? "publicContactOwnHint" : "emergencyHint" : "identityHint")}</p>
      </div>}
    </div>
    {received && <footer className="phone-qr-rescan"><button type="button" className="phone-qr-button" data-qr-rescan onClick={rescan}><QrCodeScan aria-hidden="true" />{t("scanAgain")}</button></footer>}
  </section>;
}
