import { getTranslations } from "next-intl/server";
import { ArrowRight, HeartPulse, QrCode } from "react-bootstrap-icons";
import { Link } from "@/i18n/navigation";
import { BielkiMark, BielkiOrnament } from "@/ui/basic/bielki-mark";
import { ProjectHeading } from "@/ui/components/projects/project-heading";
import "@/ui/components/projects/projects.css";

export default async function ProjectsPage() {
  const t = await getTranslations("projects");
  return <div className="projects-page">
    <ProjectHeading eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
    <div className="project-overview-grid">
      {(["sos", "mbielki"] as const).map((project, index) => <Link key={project} href={`/projects/${project}`} className="project-overview" data-project={project}>
        {project === "mbielki" && <BielkiOrnament className="project-wing-ornament" />}
        <span className="project-number">0{index + 1}</span><span className="project-symbol">{project === "sos" ? <HeartPulse /> : <BielkiMark />}</span>
        <h2>{t(`${project}.title`)}</h2><p>{t(`${project}.description`)}</p>
        <ul>{(["first", "second", "third"] as const).map(item => <li key={item}>{t(`${project}.${item}`)}</li>)}</ul>
        <span className="project-overview-action">{t("open")}<ArrowRight aria-hidden="true" /></span>
      </Link>)}
    </div>
    <section className="project-explainer"><QrCode aria-hidden="true" /><div><h2>{t("howTitle")}</h2><p>{t("howText")}</p><p className="project-muted">{t("scope")}</p></div></section>
  </div>;
}
