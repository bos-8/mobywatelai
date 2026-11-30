import { DEMO_PERSONAS, DEFAULT_PERSONA_ID, type DemoDocumentKind, type DemoPersona, type DemoPersonaId } from "./demo-personas.ts";
import { getEmergencyCard, getPublicEmergencyContact } from "./emergency-cards.ts";
import type { QrMode } from "./qr.ts";
import { getCommunications, isCommunicationItem, type CommunicationView, type CommunicationItemId } from "./phone-communications.ts";
import { getAssistantScenario } from "./demo-scenarios.ts";
import { isPhoneMoreItem, type PhoneMoreItem } from "./phone-more.ts";
import { isServiceId, type ServiceId } from "./services.ts";

export type QrView = "start" | "scanner" | "manual" | "own";
export type PhoneRoute = Readonly<{
  section: "documents" | "services" | "ai" | "more";
  moreItem: PhoneMoreItem | null;
  serviceId: ServiceId | null;
  communicationView: CommunicationView | null;
  communicationItem: CommunicationItemId | null;
  tasksOpen: boolean;
  calendarOpen: boolean;
  documentKind: DemoDocumentKind | null;
  qrMode: QrMode | null;
  qrCardKind: DemoDocumentKind | null;
  qrView: QrView;
  qrOwnKind: DemoDocumentKind;
}>;
export const HOME_PHONE_ROUTE: PhoneRoute = Object.freeze({ section: "documents", moreItem: null, serviceId: null, communicationView: null, communicationItem: null, tasksOpen: false, calendarOpen: false, documentKind: null, qrMode: null, qrCardKind: null, qrView: "start", qrOwnKind: "identity" });
const kinds = new Set<string>(DEMO_PERSONAS.flatMap(person => [...person.documents]));
const isKind = (value: string | undefined): value is DemoDocumentKind => !!value && kinds.has(value);
const qrModeFor = (kind: DemoDocumentKind): QrMode => kind === "identity" ? "identity" : kind === "medical" ? "emergency" : "document";

/** Only named UI screens and fictional IDs are addressable; QR contents never enter URLs. */
export function parsePhonePath(segments: readonly string[]): PhoneRoute | null {
  const [page, item, kind, extra] = segments;
  if (!segments.length) return HOME_PHONE_ROUTE;
  if (page === "services" && segments.length === 2 && isServiceId(item)) return { ...HOME_PHONE_ROUTE, section: "services", serviceId: item };
  if (page === "more" && segments.length === 2 && isPhoneMoreItem(item)) return { ...HOME_PHONE_ROUTE, section: "more", moreItem: item };
  if ((page === "inbox" || page === "notifications") && (segments.length === 1 || (segments.length === 2 && isCommunicationItem(page, item)))) {
    return { ...HOME_PHONE_ROUTE, communicationView: page, communicationItem: (item as CommunicationItemId | undefined) ?? null };
  }
  if (segments.length === 1 && (page === "services" || page === "ai" || page === "more")) return { ...HOME_PHONE_ROUTE, section: page };
  if (segments.length === 1 && page === "tasks") return { ...HOME_PHONE_ROUTE, tasksOpen: true };
  if (segments.length === 1 && page === "calendar") return { ...HOME_PHONE_ROUTE, calendarOpen: true };
  if (page === "documents" && isKind(item) && (segments.length === 2 || (segments.length === 3 && kind === "qr"))) {
    return { ...HOME_PHONE_ROUTE, documentKind: item, ...(kind === "qr" ? { qrMode: qrModeFor(item), qrCardKind: item } : {}) };
  }
  if (page !== "qr" || extra !== undefined) return null;
  if (segments.length === 1) return { ...HOME_PHONE_ROUTE, qrMode: "scan" };
  if (segments.length === 2 && (item === "scan" || item === "manual")) return { ...HOME_PHONE_ROUTE, qrMode: "scan", qrView: item === "scan" ? "scanner" : "manual" };
  if (segments.length === 3 && isKind(kind)) {
    if (item === "show") return { ...HOME_PHONE_ROUTE, qrMode: "scan", qrView: "own", qrOwnKind: kind };
    if (item === "document") return { ...HOME_PHONE_ROUTE, qrMode: qrModeFor(kind), qrCardKind: kind };
  }
  return null;
}

export function phonePath(route: PhoneRoute): string {
  if (route.communicationView) return `/${route.communicationView}${route.communicationItem ? `/${route.communicationItem}` : ""}`;
  if (route.qrMode === "scan") return route.qrView === "own" ? `/qr/show/${route.qrOwnKind}` : route.qrView === "scanner" ? "/qr/scan" : route.qrView === "manual" ? "/qr/manual" : "/qr";
  if (route.qrMode) return route.documentKind ? `/documents/${route.documentKind}/qr` : `/qr/document/${route.qrCardKind || (route.qrMode === "emergency" ? "medical" : "identity")}`;
  if (route.documentKind) return `/documents/${route.documentKind}`;
  if (route.tasksOpen) return "/tasks";
  if (route.calendarOpen) return "/calendar";
  if (route.section === "more" && route.moreItem) return `/more/${route.moreItem}`;
  if (route.section === "services" && route.serviceId) return `/services/${route.serviceId}`;
  return route.section === "documents" ? "" : `/${route.section}`;
}

export function phonePersona(value: unknown): DemoPersona {
  return DEMO_PERSONAS.find(person => person.id === value) ?? DEMO_PERSONAS.find(person => person.id === DEFAULT_PERSONA_ID)!;
}

export function routeForPersona(route: PhoneRoute, persona: DemoPersona): PhoneRoute {
  if (route.communicationView && route.communicationItem && !getCommunications(route.communicationView, persona).some(item => item.id === route.communicationItem)) return { ...route, communicationItem: null };
  const assigned = (kind: DemoDocumentKind) => persona.documents.some(item => item === kind);
  if ((route.documentKind && !assigned(route.documentKind)) || (route.qrCardKind && !assigned(route.qrCardKind))) return HOME_PHONE_ROUTE;
  if (route.qrMode === "scan" && route.qrView === "own") {
    const available = assigned(route.qrOwnKind) && (route.qrOwnKind !== "medical" || getEmergencyCard(persona.id)?.sharingEnabled || getPublicEmergencyContact(persona.id));
    if (!available) return { ...route, qrOwnKind: "identity" };
  }
  return route;
}

export function phoneUrl(locale: string, route: PhoneRoute, persona: DemoPersonaId, scenarioId?: unknown): string {
  const scenario = getAssistantScenario(scenarioId);
  const example = scenario?.personaId === persona && phonePath(route) === "/ai" ? `&scenario=${scenario.id}` : "";
  return `/${locale}${phonePath(route)}?persona=${persona}${example}`;
}
