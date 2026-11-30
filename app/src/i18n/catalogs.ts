import "server-only";
import type { AbstractIntlMessages } from "next-intl";
import { DEFAULT_LOCALE, type AppLocale } from "@/schema/i18n";
import plCommon from "./pl/common.json";
import plHome from "./pl/home.json";
import plAbout from "./pl/about.json";
import plTeam from "./pl/team.json";
import plProjects from "./pl/projects.json";
import plSos from "./pl/projects/sos.json";
import plBielki from "./pl/projects/mbielki.json";
import enCommon from "./en/common.json";
import enHome from "./en/home.json";
import enAbout from "./en/about.json";
import enTeam from "./en/team.json";
import enProjects from "./en/projects.json";
import enSos from "./en/projects/sos.json";
import enBielki from "./en/projects/mbielki.json";
import deCommon from "./de/common.json";
import deHome from "./de/home.json";
import deAbout from "./de/about.json";
import deTeam from "./de/team.json";
import deProjects from "./de/projects.json";
import deSos from "./de/projects/sos.json";
import deBielki from "./de/projects/mbielki.json";

// Register route patterns explicitly so Next.js includes the JSON in its build.
const catalogs = {
  pl: {
    common: plCommon,
    pages: {
      "/": plHome,
      "/about": plAbout,
      "/team": plTeam,
      "/projects": plProjects,
      "/projects/sos": plSos,
      "/projects/mbielki": plBielki,
    },
  },
  en: {
    common: enCommon,
    pages: {
      "/": enHome,
      "/about": enAbout,
      "/team": enTeam,
      "/projects": enProjects,
      "/projects/sos": enSos,
      "/projects/mbielki": enBielki,
    },
  },
  de: {
    common: deCommon,
    pages: {
      "/": deHome,
      "/about": deAbout,
      "/team": deTeam,
      "/projects": deProjects,
      "/projects/sos": deSos,
      "/projects/mbielki": deBielki,
    },
  },
};

export type PagePath = keyof (typeof catalogs)[AppLocale]["pages"];

export function getMessagesForLocale(locale: AppLocale): AbstractIntlMessages {
  return Object.values(catalogs[locale].pages).reduce<AbstractIntlMessages>(
    (messages, page) => ({ ...messages, ...page }),
    catalogs[locale].common,
  );
}

export function getCommonMessages(locale: AppLocale = DEFAULT_LOCALE) {
  return catalogs[locale].common.common;
}

export function getPageMessages<Path extends PagePath>(
  pathname: Path,
  locale: AppLocale = DEFAULT_LOCALE,
) {
  return {
    ...catalogs[locale].common,
    ...catalogs[locale].pages[pathname],
  };
}
