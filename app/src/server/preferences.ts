import "server-only";
import { cookies } from "next/headers";
import { isPreferenceCookieName } from "@/cookies/core";
import { isAppContrast } from "@/schema/contrast";
import { isAppTheme } from "@/schema/theme";

function cookieName(value: string | undefined, fallback: string) {
  const name = value?.trim() || fallback;
  if (!isPreferenceCookieName(name)) throw new Error("Invalid preference cookie name");
  return name;
}

export function getPreferenceConfig() {
  return {
    languageCookieName: cookieName(process.env.LANGUAGE_COOKIE_NAME, "mobywatelai_locale"),
    themeCookieName: cookieName(process.env.THEME_COOKIE_NAME, "mobywatelai_theme"),
    contrastCookieName: cookieName(process.env.CONTRAST_COOKIE_NAME, "mobywatelai_contrast"),
    cookieDomain: process.env.UI_PREFERENCE_COOKIE_DOMAIN?.trim() || "",
  };
}

export async function getPreferences() {
  const config = getPreferenceConfig();
  const store = await cookies();
  const theme = store.get(config.themeCookieName)?.value;
  const contrast = store.get(config.contrastCookieName)?.value;
  return {
    theme: isAppTheme(theme) ? theme : "system",
    contrast: isAppContrast(contrast) ? contrast : "normal",
  } as const;
}
