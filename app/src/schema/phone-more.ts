export const PHONE_MORE_SECTIONS = [
  { id: "personal", items: ["contact", "residence", "passport"] },
  { id: "settings", items: ["password", "biometrics", "notifications", "appearance", "language", "certificates"] },
  { id: "other", items: ["activity", "about", "support", "rating", "idea", "deactivate"] },
] as const;

export type PhoneMoreItem = typeof PHONE_MORE_SECTIONS[number]["items"][number];
