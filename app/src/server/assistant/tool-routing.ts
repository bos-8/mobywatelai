/** Server-owned routing, based on the user's request rather than model-produced text. */
export type ProfileReadTool = "read_citizen_check" | "read_driver_documents" | "read_pesel_reservation_status" | "read_my_documents" | "read_health_card" | "read_calendar_deadlines" | "read_app_settings" | "read_emergency_access" | "read_app_context";
const profileReads: readonly string[] = ["read_citizen_check", "read_driver_documents", "read_pesel_reservation_status", "read_my_documents", "read_health_card", "read_calendar_deadlines", "read_app_settings", "read_emergency_access", "read_app_context"];
export const isProfileReadTool = (name: string): name is ProfileReadTool => profileReads.includes(name);
export function requiredProfileReadForMessage(text: string): ProfileReadTool | undefined {
  const tool = requiredToolForMessage(text);
  return tool && isProfileReadTool(tool) ? tool : undefined;
}
export function requiredToolForMessage(text: string): ProfileReadTool | "prepare_preferences" | "offer_choices" | "read_app_guide" | "show_app_setting" | undefined {
  const normalized = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const choiceRequired = !/krwaw|nieprzytom|rann|poszkodowan/i.test(text) && !/\d{9}/.test(text) && /stłuczk|kolizj|torach|rogatk|wszyscy.{0,50}(bezpiecz|poza)/i.test(text);
  if (/^(zmień|ustaw|włącz)\s.*motyw.*(ciem|jasn|system)/i.test(text)) return "prepare_preferences";
  if (choiceRequired) return "offer_choices";
  if (!/^(szukaj|szukam|znajdz|search|find|suche)\b/.test(normalized)) {
    if (/punkt\w*\s+karn|penalty\s+points|fuhrerscheinpunkte|verkehrspunkte|punkte.{0,25}flensburg/.test(normalized)) return "read_driver_documents";
    if (/pesel/.test(normalized) && /czy (mam|moj)|jaki.*status|is my|ist mein/.test(normalized)) return "read_pesel_reservation_status";
    if (/co mi wygasa|moje terminy|jakie mam terminy|my deadlines|meine fristen/.test(normalized)) return "read_calendar_deadlines";
    if (/moje dokumenty|jakie mam dokumenty|my documents|meine dokumente/.test(normalized)) return "read_my_documents";
    if (/czy kazdy|kto moze|who can|wer darf/.test(normalized) && /leki|kar[tc]|zdrow|medical|gesundheit/.test(normalized)) return "read_emergency_access";
    if (/mam|moj|moje|przyjmuje|my |meine /.test(normalized) && /leki|lekow|chorob|alerg|grup.{0,10}krwi|medication|blood group|allerg|blutgruppe|medikamente/.test(normalized)) return "read_health_card";
  }
  const settingWords = /motyw|wyglad|kontrast|jezyk|biometri|hasl|powiadom|certyfikat|kontakt|zameld|paszport|ustawien|theme|appearance|contrast|language|password|notification|setting|sprache|design|passwort|einstellung|benachrichtigung/;
  if (settingWords.test(normalized)) {
    if (/^(jaki|jakie|jaka|what|which|welche).{0,45}(mam|moj|my|current|aktuell|meine)/.test(normalized)) return "read_app_settings";
    if (/^(jak |gdzie |w jaki sposob|how |where |wie |wo )/.test(normalized)) return "read_app_guide";
    if (/^(pokaz|otworz|przejdz|show|open|offne|zeige)/.test(normalized)) return "show_app_setting";
  }
  if (/\bobywatel check\b|\bcitizen check\b|\bburger.?check\b/.test(normalized) ||
    /^(podsumuj|podsumowanie|ocen|sprawdz|przeglad).{0,65}(mnie|moj|obywatel)/.test(normalized) ||
    /^(summari[sz]e|summary|overview).{0,65}(\bme\b|\bmy\b|citizen)/.test(normalized) ||
    /^(fasse|zusammenfassung|uberblick).{0,65}(mich|mein|burger)/.test(normalized)) return "read_citizen_check";
}
