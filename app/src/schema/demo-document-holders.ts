import { DEMO_PERSONAS } from "./demo-personas.ts";

/** Authored fictional document fields, never a registry lookup or a real PESEL. */
const holders = Object.freeze(Object.fromEntries(DEMO_PERSONAS.map(person => {
  const [givenName, ...surname] = person.name.split(" ");
  return [person.id, Object.freeze({
    givenNames: givenName, surname: surname.join(" "),
    citizenship: person.id === "A18" ? "ukraine" as const : "poland" as const,
    birthPlace: person.id === "A18" ? "Lwów" : person.city,
    peselMasked: `•••••••${person.id.slice(1).padStart(4, "0")}`,
    identityIssuedOn: "2023-07-14",
  })];
})));

export function getDemoDocumentHolder(personaId: unknown) {
  return typeof personaId === "string" && Object.hasOwn(holders, personaId) ? holders[personaId] : null;
}
