import { getLocale, getTranslations } from "next-intl/server";
import { Check2, ChatDots, ShieldCheck } from "react-bootstrap-icons";
import { ASSISTANT_SCENARIOS, assistantScenarioUrl } from "@/schema/demo-scenarios";
import { getDemoPersona } from "@/schema/demo-personas";
import type { AppLocale } from "@/schema/i18n";
import { BielkiMark, BielkiOrnament } from "@/ui/basic/bielki-mark";
import { ProjectHeading } from "@/ui/components/projects/project-heading";
import { DemoLaunch } from "@/ui/components/projects/demo-launch";
import "@/ui/components/projects/projects.css";

export default async function BielkiProjectPage() {
  const t = await getTranslations("projectBielki"), scenarios = await getTranslations("home.phone.scenarios");
  const locale = await getLocale() as AppLocale;
  return <article className="projects-page">
    <div className="project-bielki-hero"><BielkiOrnament className="project-wing-ornament" /><BielkiMark className="project-bielki-mark" />
      <ProjectHeading back={t("back")} eyebrow="mBielki" title="Osobisty Bielki" lead={t("lead")}>
        <div className="project-ready-badge">Bielik PERUN ready</div><p className="project-muted">{t("modelNote")}</p>
      </ProjectHeading>
    </div>
    <section className="project-capabilities" aria-label={t("capabilitiesTitle")}>{(["read", "ask", "confirm"] as const).map((item, index) => {
      const Icon = [ChatDots, Check2, ShieldCheck][index];
      return <div key={item}><Icon aria-hidden="true" /><h2>{t(`capabilities.${item}.title`)}</h2><p>{t(`capabilities.${item}.text`)}</p></div>;
    })}</section>
    <section aria-labelledby="bielki-scenarios"><div className="project-section-heading"><h2 id="bielki-scenarios">{t("scenariosTitle")}</h2><p>{t("scenariosHint")}</p></div>
      <div className="project-scenario-grid">{ASSISTANT_SCENARIOS.map((scenario, index) => <section className="project-scenario" key={scenario.id} data-scenario={scenario.id}>
        <p className="project-eyebrow">{String(index + 1).padStart(2, "0")} · {getDemoPersona(scenario.personaId).name}</p>
        <h3>{scenarios(`${scenario.id}.title`)}</h3><blockquote>{scenarios(`${scenario.id}.prompt`)}</blockquote><p>{scenarios(`${scenario.id}.result`)}</p>
        <DemoLaunch path={assistantScenarioUrl(locale, scenario.id)} label={t("try")} qrLabel={t("showQr")} hint={t("qrHint")} compact />
      </section>)}</div>
    </section>
    <aside className="project-important"><h2>{t("limitsTitle")}</h2><p>{t("limits")}</p><p>{t("safety")}</p><a href="https://www.gov.pl/web/numer-alarmowy-112/jak-zglaszac" target="_blank" rel="noopener noreferrer">{t("safetySource")}</a></aside>
  </article>;
}
