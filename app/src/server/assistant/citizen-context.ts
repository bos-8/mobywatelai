import "server-only";
import pl from "../../i18n/pl/home.json" with { type: "json" };
import en from "../../i18n/en/home.json" with { type: "json" };
import de from "../../i18n/de/home.json" with { type: "json" };
import { DEMO_PERSONAS, DEMO_REFERENCE_DATE } from "../../schema/demo-personas.ts";
import { getDemoIdentityDocument } from "../../schema/demo-documents.ts";
import { getDemoDocumentDetails } from "../../schema/demo-document-details.ts";
import { getDemoDocumentHolder } from "../../schema/demo-document-holders.ts";
import { getDemoDocumentValidity } from "../../schema/document-validity.ts";
import { getDemoContactDetails } from "../../schema/demo-contact-details.ts";
import { getEmergencyCard, getMissingHealthFields } from "../../schema/emergency-cards.ts";
import { getEmergencySupport } from "../../schema/emergency-support.ts";
import { getDemoVehicle } from "../../schema/demo-vehicles.ts";
import { getDemoDriverPoints } from "../../schema/demo-driver-points.ts";
import { PESEL_RESERVATIONS } from "../../schema/demo-citizen-check.ts";
import { getCalendarTasks } from "../../schema/calendar-tasks.ts";
import type { AssistantLocale } from "../../schema/assistant.ts";

/** Only the server-selected sender; never accept a subject override from a prompt or model tool. */
export function getCitizenContext(personaId: unknown, locale: AssistantLocale) {
  const person = DEMO_PERSONAS.find(person => person.id === personaId);
  if (!person) return null;
  const copy = ({ pl, en, de })[locale].home, health = getEmergencyCard(person.id);
  return {
    source: "fictional_profile", referenceDate: DEMO_REFERENCE_DATE,
    sender: { id: person.id, name: person.name, age: person.age, birthDate: person.birthDate, profileCity: person.city,
      role: person.role, roleDescription: copy.personas.roles[person.role], vision: person.vision, description: copy.personas.summaries[person.id] },
    contactDetails: getDemoContactDetails(person.id), peselReserved: PESEL_RESERVATIONS[person.id],
    documents: person.documents.map(kind => ({ kind, validity: getDemoDocumentValidity(person.id, kind),
      record: kind === "identity" ? { ...getDemoIdentityDocument(person.id), holder: getDemoDocumentHolder(person.id) } : kind === "medical" ? { available: health !== null } : getDemoDocumentDetails(person.id, kind) })),
    healthCard: health, healthSupport: getEmergencySupport(person.id, locale), missingHealthFields: getMissingHealthFields(health),
    vehicle: getDemoVehicle(person.id), driverPoints: getDemoDriverPoints(person.id), fines: null,
    deadlines: [...getCalendarTasks(person.id, "document"), ...getCalendarTasks(person.id, "vehicle")],
    location: { currentPosition: null, gpsAvailable: false, profileCityIsCurrentPosition: false },
    limitations: { accountDataSource: "fixed_examples_not_live_registries", bloodGroupIsVerifiedLabResult: false,
      localReminderPreferencesAvailable: false, automaticEmergencyCalls: false, automaticFamilyNotifications: false },
  };
}
