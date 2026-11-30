export const PHONE_MORE_SECTIONS = [
  { id: "personal", items: ["contact", "residence", "passport"] },
  { id: "settings", items: ["password", "biometrics", "notifications", "appearance", "language", "certificates"] },
  { id: "other", items: ["activity", "about", "support", "rating", "idea", "deactivate"] },
] as const;

export type PhoneMoreItem = typeof PHONE_MORE_SECTIONS[number]["items"][number];
export const PHONE_MORE_ITEMS: readonly PhoneMoreItem[] = PHONE_MORE_SECTIONS.flatMap(section => [...section.items]);
export function isPhoneMoreItem(value: unknown): value is PhoneMoreItem {
  return typeof value === "string" && PHONE_MORE_ITEMS.some(item => item === value);
}
