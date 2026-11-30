"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HOME_PHONE_ROUTE, parsePhonePath, phonePersona, phoneUrl, routeForPersona, type PhoneRoute } from "@/schema/phone-navigation";
import type { DemoPersonaId } from "@/schema/demo-personas";

export function usePhoneNavigation() {
  const locale = useLocale(), pathname = usePathname(), search = useSearchParams(), router = useRouter();
  const previousUrls = useRef(new Map<string, string>());
  const persona = phonePersona(search.get("persona"));
  const route = routeForPersona(parsePhonePath(pathname.split("/").filter(Boolean).slice(1)) || HOME_PHONE_ROUTE, persona);
  const canonical = phoneUrl(locale, route, persona.id, search.get("scenario"));
  const requested = `${pathname}${search.size ? `?${search.toString()}` : ""}`;
  useEffect(() => {
    // A delayed effect must not overwrite a navigation already performed by the user.
    if (`${window.location.pathname}${window.location.search}` === requested && requested !== canonical) {
      router.replace(canonical, { scroll: false });
    }
  }, [canonical, requested, router]);

  const navigate = (next: PhoneRoute, nextPersona: DemoPersonaId = persona.id) => {
    const url = phoneUrl(locale, routeForPersona(next, phonePersona(nextPersona)), nextPersona, search.get("scenario"));
    const previous = `${window.location.pathname}${window.location.search}`;
    if (url !== previous) {
      previousUrls.current.set(url, previous);
      router.push(url, { scroll: false });
    }
  };
  const back = (fallback: PhoneRoute) => {
    const previous = previousUrls.current.get(`${window.location.pathname}${window.location.search}`);
    if (typeof previous === "string") {
      const url = new URL(previous, window.location.origin);
      const previousRoute = parsePhonePath(url.pathname.split("/").filter(Boolean).slice(1));
      if (url.searchParams.get("persona") === persona.id && url.pathname !== window.location.pathname && previousRoute?.qrMode === fallback.qrMode) { router.back(); return; }
    }
    navigate(fallback);
  };
  return { persona, route, navigate, back };
}
