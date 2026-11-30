import { getLocale, getTranslations } from "next-intl/server";
import { Check2, ChatDots, ExclamationTriangle, Gear, PersonVcard, Search, ShieldCheck } from "react-bootstrap-icons";
import { ASSISTANT_SCENARIOS, assistantScenarioUrl } from "@/schema/demo-scenarios";
import { getDemoPersona } from "@/schema/demo-personas";
import type { AppLocale } from "@/schema/i18n";
import { BielkiMark, BielkiOrnament } from "@/ui/basic/bielki-mark";
import { Link } from "@/i18n/navigation";
import { ProjectHeading } from "@/ui/components/projects/project-heading";
import { DemoLaunch } from "@/ui/components/projects/demo-launch";
import "@/ui/components/projects/projects.css";

const featureGroups = [
  { id: "application", icon: Search, items: ["help", "search", "conversation", "letters"] },
  { id: "preferences", icon: Gear, items: ["theme", "contrast", "language"] },
  { id: "citizen", icon: PersonVcard, items: ["status", "context", "reminders"] },
  { id: "safety", icon: ExclamationTriangle, items: ["railway", "collision", "hazards", "fraud"] },
] as const;
const preferenceScenarios = new Set(["theme", "language", "appearance"]);
const applicationScenarios = new Set(["appHelp", "conversation", "settingsSearch", "newConversation", "search"]);
const safetyScenarios = new Set(["railway", "crossing", "collision", "animal", "scam"]);

export default async function BielkiProjectPage() {
  const t = await getTranslations("projectBielki"), scenarios = await getTranslations("home.phone.scenarios");
  const locale = await getLocale() as AppLocale;
  return <article className="projects-page">
    <div className="project-bielki-hero"><BielkiOrnament className="project-wing-ornament" /><BielkiMark className="project-bielki-mark" />
      <ProjectHeading back={t("back")} eyebrow="mBielki" title="Osobisty Bielki" lead={t("lead")}>
        <div className="project-ready-badge">Bielik PERUN ready</div><p className="project-muted">{t("modelNote")}</p>
      </ProjectHeading>
    </div>
    <nav className="project-case-nav" aria-label={t("catalog.contents")}><a href="#bielki-features">{t("catalog.title")}</a><a href="#bielki-flows">{t("flows.title")}</a><a href="#bielki-scenarios">{t("scenariosTitle")}</a></nav>
    <section className="project-onprem-summary" aria-labelledby="bielki-onprem" data-project-onprem>
      <h2 id="bielki-onprem">{t("onprem.title")}</h2><p>{t("onprem.description")}</p><Link href="/about#onprem">{t("onprem.openArchitecture")}</Link>
    </section>
    <section className="project-capabilities" aria-label={t("capabilitiesTitle")}>{(["read", "ask", "confirm"] as const).map((item, index) => {
      const Icon = [ChatDots, Check2, ShieldCheck][index];
      return <div key={item}><Icon aria-hidden="true" /><h2>{t(`capabilities.${item}.title`)}</h2><p>{t(`capabilities.${item}.text`)}</p></div>;
    })}</section>
    <section id="bielki-features" className="project-feature-catalog" aria-labelledby="bielki-features-title">
      <div className="project-section-heading"><h2 id="bielki-features-title">{t("catalog.title")}</h2><p>{t("catalog.description")}</p></div>
      <div className="project-feature-groups">{featureGroups.map(group => <section key={group.id} data-bielki-feature-group={group.id} data-domain={group.id}>
        <h3><group.icon aria-hidden="true" />{t(`catalog.groups.${group.id}`)}</h3>
        <ul>{group.items.map(item => <li key={item} data-bielki-feature={item}><h4>{t(`catalog.items.${item}.title`)}</h4><p>{t(`catalog.items.${item}.body`)}</p><blockquote>{t(`catalog.items.${item}.example`)}</blockquote></li>)}</ul>
      </section>)}</div>
    </section>
    <section id="bielki-flows" className="project-safety-flows" aria-labelledby="bielki-flows-title">
      <div className="project-section-heading"><h2 id="bielki-flows-title">{t("flows.title")}</h2><p>{t("flows.description")}</p></div>
      <div className="project-flow-grid">{(["railway", "collision"] as const).map(flow => <article key={flow} data-assistant-flow={flow}>
        <h3>{t(`flows.${flow}.title`)}</h3><ol>{(["first", "second", "third", "fourth"] as const).map(step => <li key={step}><h4>{t(`flows.${flow}.steps.${step}.title`)}</h4><p>{t(`flows.${flow}.steps.${step}.body`)}</p></li>)}</ol>
        {flow === "collision" && <Link className="project-button" data-collision-service href="/services/collision?persona=A04">{t("flows.collision.openService")}</Link>}
        <a className="project-flow-source" href={flow === "railway" ? "https://www.plk-sa.pl/o-spolce/biuro-prasowe/aktualnosci/szczegoly/jak-zachowac-sie-na-przejezdzie-10359" : "https://www.gov.pl/web/cyfryzacja/rok-z-mstluczka--tak-mobywatel-ulatwia-zycie-po-kolizji-drogowej"} target="_blank" rel="noopener noreferrer">{t(`flows.${flow}.source`)}</a>
      </article>)}</div>
    </section>
    <section id="bielki-scenarios" aria-labelledby="bielki-scenarios-title"><div className="project-section-heading"><h2 id="bielki-scenarios-title">{t("scenariosTitle")}</h2><p>{t("scenariosHint")}</p></div>
      <div className="project-scenario-grid">{ASSISTANT_SCENARIOS.map((scenario, index) => <section className="project-scenario" key={scenario.id} data-scenario={scenario.id} data-domain={preferenceScenarios.has(scenario.id) ? "preferences" : applicationScenarios.has(scenario.id) ? "application" : safetyScenarios.has(scenario.id) ? "safety" : "citizen"}>
        <p className="project-eyebrow">{String(index + 1).padStart(2, "0")} · {getDemoPersona(scenario.personaId).name}</p>
        <h3>{scenarios(`${scenario.id}.title`)}</h3><blockquote>{scenarios(`${scenario.id}.prompt`)}</blockquote><p>{scenarios(`${scenario.id}.result`)}</p>
        <DemoLaunch path={assistantScenarioUrl(locale, scenario.id)} label={t("try")} qrLabel={t("showQr")} hint={t("qrHint")} compact />
      </section>)}</div>
    </section>
    <aside className="project-important"><h2>{t("limitsTitle")}</h2><p>{t("limits")}</p><p>{t("safety")}</p><a href="https://www.gov.pl/web/numer-alarmowy-112/jak-zglaszac" target="_blank" rel="noopener noreferrer">{t("safetySource")}</a></aside>
  </article>;
}
