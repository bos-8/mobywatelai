import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ArrowRight, Download, Github, Linkedin, ShieldCheck } from "react-bootstrap-icons";
import { Link } from "@/i18n/navigation";
import { PROJECT_TEAM, TARGET_ARCHITECTURE, AWS_ARCHITECTURE, AWS_SUPPORT, ONPREM_ARCHITECTURE, ONPREM_DATA } from "@/config/project";
import { ArchitectureDiagram, ArchitectureIcon } from "@/ui/components/about/architecture-diagram";
import { BielkiMark, BielkiEngraving } from "@/ui/basic/bielki-mark";
import "@/ui/components/about/about.css";

export async function generateMetadata() {
  const t = await getTranslations("about");
  return { title: `${t("title")} · mObywatel.ai`, description: t("description") };
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  const t = await getTranslations("about");
  const target = TARGET_ARCHITECTURE.map(node => ({ ...node, title: t(`target.nodes.${node.id}.title`), description: t(`target.nodes.${node.id}.description`) }));
  const aws = AWS_ARCHITECTURE.map(node => ({ ...node, title: t(`aws.nodes.${node.id}.title`), description: t(`aws.nodes.${node.id}.description`) }));
  const onprem = ONPREM_ARCHITECTURE.map(node => ({ ...node, title: t(`onprem.nodes.${node.id}.title`), description: t(`onprem.nodes.${node.id}.description`) }));
  const onpremData = ONPREM_DATA.map(node => ({ ...node, title: t(`onprem.nodes.${node.id}.title`), description: t(`onprem.nodes.${node.id}.description`) }));
  return <article className="project-about" data-project-about>
    <header className="project-about-hero">
      <div className="project-about-hero-copy"><p className="project-about-eyebrow">{t("title")} <span aria-hidden="true">/</span> mObywatel.ai</p>
        <h1>BIELIK <span>PERUN READY</span></h1>
        <p className="project-about-lead">{t("heroLead")}</p><p className="project-about-intro">{t("heroText")}</p>
        <div className="project-about-actions"><Link href="/" className="project-about-primary">{t("openDemo")}<ArrowRight aria-hidden="true" /></Link><Link href="/projects">{t("explore")}<ArrowRight aria-hidden="true" /></Link></div>
      </div>
      <div className="project-about-hero-art" aria-hidden="true"><BielkiEngraving id="about-bielki" className="project-about-engraving" /><BielkiMark className="project-about-mark" /><span>LLM + TOOLS + MCP</span></div>
    </header>
    <p className="project-about-model-note"><small>{t("modelNote")}</small></p>
    <nav className="project-about-contents" aria-label={t("contents")}>{(["approach", "target", "onprem", "aws", "team"] as const).map(section => <a key={section} href={`#${section}`}>{t(`nav.${section}`)}</a>)}</nav>
    <section id="approach" className="project-about-section" aria-labelledby="about-approach-title">
      <p className="project-about-eyebrow">{t("approach.eyebrow")}</p><h2 id="about-approach-title">{t("approach.title")}</h2><p className="project-about-section-lead">{t("approach.lead")}</p>
      <ol className="project-about-principles">{(["context", "resources", "quality"] as const).map((item, index) => <li key={item}><span aria-hidden="true">0{index + 1}</span><h3>{t(`approach.items.${item}.title`)}</h3><p>{t(`approach.items.${item}.body`)}</p></li>)}</ol>
    </section>
    <section id="target" className="project-about-section" aria-labelledby="about-target-title">
      <p className="project-about-eyebrow">{t("target.eyebrow")}</p><h2 id="about-target-title">{t("target.title")}</h2><p className="project-about-section-lead">{t("target.description")}</p>
      <ArchitectureDiagram id="target" title={t("target.title")} status={t("target.status")} caption={t("target.caption")} nodes={target} plannedLabel={t("diagram.planned")} />
      <div className="project-about-data-note"><ShieldCheck aria-hidden="true" /><div><h3>{t("target.databaseTitle")}</h3><p>{t("target.databaseText")}</p></div></div>
    </section>
    <section id="onprem" className="project-about-section" aria-labelledby="about-onprem-title">
      <p className="project-about-eyebrow">{t("onprem.eyebrow")}</p><h2 id="about-onprem-title">{t("onprem.title")}</h2><p className="project-about-section-lead">{t("onprem.description")}</p>
      <ArchitectureDiagram id="onprem" title={t("onprem.diagramTitle")} status={t("onprem.status")} caption={t("onprem.caption")} nodes={onprem} branch={{ title: t("onprem.branchTitle"), nodes: onpremData }} bidirectional plannedLabel={t("diagram.planned")} />
      <ul className="project-about-principles">{(["privacy", "operations", "hardware"] as const).map(item => <li key={item}><h3>{t(`onprem.requirements.${item}.title`)}</h3><p>{t(`onprem.requirements.${item}.body`)}</p></li>)}</ul>
      <p className="project-about-runtime-note project-about-onprem-note">{t("onprem.scope")} <a href="https://docs.vllm.ai/en/latest/serving/openai_compatible_server/" target="_blank" rel="noopener noreferrer">{t("onprem.source")}</a></p>
    </section>
    <section id="aws" className="project-about-section" aria-labelledby="about-aws-title">
      <p className="project-about-eyebrow">{t("aws.eyebrow")} <span className="project-about-region">eu-central-1</span></p><h2 id="about-aws-title">{t("aws.title")}</h2><p className="project-about-section-lead">{t("aws.description")}</p>
      <ArchitectureDiagram id="aws" title="AWS · Frankfurt" status={t("aws.status")} caption={t("aws.caption")} nodes={aws} plannedLabel={t("diagram.planned")} />
      <ul className="project-about-support">{AWS_SUPPORT.map(service => <li key={service.id} data-tone={service.tone}><ArchitectureIcon icon={service.icon} /><div><h3>{t(`aws.support.${service.id}.title`)}</h3><p>{t(`aws.support.${service.id}.description`)}</p></div></li>)}</ul>
      <p className="project-about-runtime-note">{t("aws.dataNote")}</p>
      <div className="project-about-download"><a href={`/architecture/about-${locale}.drawio`} download><Download aria-hidden="true" />{t("diagram.download")}</a><p>{t("diagram.local")} <a href="/architecture/drawio/NOTICE.txt">{t("diagram.licenses")}</a></p></div>
    </section>
    <section id="team" className="project-about-section project-about-team" aria-labelledby="about-team-title">
      <div className="project-team-heading"><div><p className="project-about-eyebrow">{t("team.eyebrow")}</p><h2 id="about-team-title">{t("team.title")}</h2><p className="project-team-name">FeatureFromTheFuture</p><p className="project-about-section-lead">{t("team.description")}</p></div>
        <div className="project-team-logo"><Image src="/branding/feature-from-the-future.png" width={1254} height={1254} sizes="(max-width: 700px) 220px, 250px" alt={t("team.logoAlt")} /></div>
      </div>
      <ul className="project-team-list">{PROJECT_TEAM.map(person => <li key={person.id} data-team-member={person.id}><div><h3>{person.name}</h3><div className="project-team-profiles">
        <a href={person.github} data-team-profile="github" target="_blank" rel="noopener noreferrer" aria-label={t("team.profileLabel", { provider: "GitHub", name: person.name })}><Github aria-hidden="true" />GitHub</a>
        <a href={person.linkedin} data-team-profile="linkedin" target="_blank" rel="noopener noreferrer" aria-label={t("team.profileLabel", { provider: "LinkedIn", name: person.name })}><Linkedin aria-hidden="true" />LinkedIn</a>
      </div></div><div><p className="project-team-role">{t(`team.members.${person.id}.role`)}</p><p>{t(`team.members.${person.id}.education`)}</p></div></li>)}</ul>
    </section>
  </article>;
}
