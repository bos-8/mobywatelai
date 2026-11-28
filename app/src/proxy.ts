import createMiddleware from "next-intl/middleware";
import { PREFERENCE_COOKIE_MAX_AGE } from "@/cookies/preferences";
import { routing } from "@/i18n/routing";
import { getPreferenceConfig } from "@/server/preferences";

export default createMiddleware({
  ...routing,
  localeCookie: {
    name: getPreferenceConfig().languageCookieName,
    maxAge: PREFERENCE_COOKIE_MAX_AGE,
    sameSite: "lax",
  },
});

export const config = {
  matcher: ["/((?!api(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|.*\\..*).*)", "/(pl|en|de)/:path*"],
};
