"use client";

import { useTranslations } from "next-intl";
import { Lock, Unlock } from "react-bootstrap-icons";
import { Button } from "@/ui/basic/button";
import { BielkiMark } from "@/ui/basic/bielki-mark";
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
    {active && <AvatarPicker persona={persona} onSelect={onSelectPersona} />}
    <section className="workspace-bielki" data-workspace-bielki aria-label="Bielik PERUN READY">
      <div className="workspace-bielki-heading"><BielkiMark className="workspace-bielki-mark" />
        <h2>Bielik PERUN READY</h2>
      </div>
    </section>
    {showControls && <section className="workspace-mobile-controls" aria-label={t("preferences")}>
      <NavigationGroup items={primaryNavigation} pathname={pathname} label={navigation("primary")} variant="mobile" onNavigate={onNavigate} />
      <div className="workspace-preferences">
        <LangSelector placement="bottom" cookieName={languageCookieName} tooltipTopLayer />
        <ThemeSelector tooltipTopLayer /><ContrastSelector tooltipTopLayer />
      </div>
    </section>}
    <a href="/licenses/mobywatel-ai.txt" target="_blank" rel="noopener noreferrer" className="workspace-source-link">{t("sourceLicense")}</a>
  </div>;
}
