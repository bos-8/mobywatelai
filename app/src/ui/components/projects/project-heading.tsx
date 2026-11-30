import type { ReactNode } from "react";
import { ArrowLeft } from "react-bootstrap-icons";
import { Link } from "@/i18n/navigation";

export function ProjectHeading({ back, eyebrow, title, lead, children }: {
  back?: string; eyebrow: string; title: string; lead: string; children?: ReactNode;
}) {
  return <header className="project-heading">
    {back && <Link className="project-back" href="/projects"><ArrowLeft aria-hidden="true" />{back}</Link>}
    <p className="project-eyebrow">{eyebrow}</p><h1>{title}</h1><p className="project-lead">{lead}</p>{children}
  </header>;
}
