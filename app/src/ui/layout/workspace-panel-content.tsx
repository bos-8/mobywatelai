"use client";

import { useTranslations } from "next-intl";
import { Lock, Unlock } from "react-bootstrap-icons";
import { Button } from "@/ui/basic/button";
import { usePathname } from "@/i18n/navigation";
import { primaryNavigation } from "@/config/navigation";
import type { DemoPersona, DemoPersonaId } from "@/schema/demo-personas";
import { AvatarPicker } from "@/ui/components/avatar-picker";
import { LangSelector } from "@/ui/components/lang-selector";
import { ThemeSelector } from "@/ui/components/theme-selector";
import { ContrastSelector } from "@/ui/components/contrast-selector";
import { NavigationGroup } from "./navigation-group";

export function WorkspacePanelContent({ persona, onSelectPersona, phoneLocked, onTogglePhoneLock, active, showControls, languageCookieName, onNavigate }: {
  persona: DemoPersona; onSelectPersona: (id: DemoPersonaId) => void;
  phoneLocked: boolean; onTogglePhoneLock: () => void;
  active: boolean; showControls: boolean; languageCookieName: string; onNavigate: () => void;
}) {
  const t = useTranslations("home.workspace");
  const navigation = useTranslations("common.navigation");
  const qr = useTranslations("home.qr");
  const pathname = usePathname();
  return <div className="workspace-panel-body">
    <Button className="workspace-lock-toggle" onClick={onTogglePhoneLock} data-phone-lock-toggle data-lock-state={phoneLocked ? "locked" : "unlocked"}>
      {phoneLocked ? <Unlock aria-hidden="true" /> : <Lock aria-hidden="true" />}{qr(phoneLocked ? "unlock" : "lock")}
    </Button>
    {showControls && <>
      <NavigationGroup items={primaryNavigation} pathname={pathname} label={navigation("primary")} variant="mobile" onNavigate={onNavigate} />
      <div className="workspace-preferences" aria-label={t("preferences")}>
        <LangSelector placement="bottom" cookieName={languageCookieName} tooltipTopLayer />
        <ThemeSelector tooltipTopLayer /><ContrastSelector tooltipTopLayer />
      </div>
    </>}
    {active && <AvatarPicker persona={persona} onSelect={onSelectPersona} />}
    <section className="workspace-info">
      <span className="workspace-kicker">{t("preview")}</span>
      <h2>{t("device")}</h2><p>{t("screenSize")}</p>
      <dl className="workspace-facts">
        <div><dt>{t("viewLabel")}</dt><dd>{t("viewValue")}</dd></div>
        <div><dt>{t("dataLabel")}</dt><dd>{persona.name}</dd></div>
      </dl>
    </section>
    <section className="workspace-info">
      <h2>{t("aboutTitle")}</h2><p>{t("description")}</p>
    </section>
    <a href="/licenses/mobywatel-ai.txt" target="_blank" rel="noopener noreferrer" className="workspace-source-link">{t("sourceLicense")}</a>
  </div>;
}
