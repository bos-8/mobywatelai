import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowLeftRight, ArrowReturnRight, GpuCard } from "react-bootstrap-icons";
import { BielkiMark } from "@/ui/basic/bielki-mark";
import type { DiagramIcon, DiagramTone } from "@/config/project";

export function ArchitectureIcon({ icon }: { icon: DiagramIcon }) {
  return icon === "gpu" ? <GpuCard className="project-diagram-icon project-diagram-gpu" aria-hidden="true" />
    : icon === "bielki" ? <BielkiMark className="project-diagram-icon project-diagram-bielki" />
    : <Image className="project-diagram-icon" src={`/architecture/drawio/${icon}.png`} width={128} height={128} sizes="48px" alt="" />;
}

type DiagramNode = { id: string; title: string; description: string; icon: DiagramIcon; tone?: DiagramTone; planned?: boolean };

function ArchitectureFlow({ nodes, plannedLabel, bidirectional }: { nodes: readonly DiagramNode[]; plannedLabel: string; bidirectional?: boolean }) {
  const Arrow = bidirectional ? ArrowLeftRight : ArrowRight;
  return <ol className="project-diagram-flow" style={{ "--diagram-columns": nodes.length } as CSSProperties}>
    {nodes.map((node, index) => <li key={node.id} className="project-diagram-node" data-tone={node.tone ?? "blue"} data-planned={node.planned || undefined}>
      <div className="project-diagram-node-top"><ArchitectureIcon icon={node.icon} /><span className="project-diagram-number" aria-hidden="true">0{index + 1}</span></div>
      <h4>{node.title}</h4><p>{node.description}</p>
      {node.planned && <span className="project-diagram-planned">{plannedLabel}</span>}
      {index < nodes.length - 1 && <Arrow className="project-diagram-arrow" aria-hidden="true" />}
    </li>)}
  </ol>;
}

export function ArchitectureDiagram({ id, title, status, caption, nodes, plannedLabel, branch, bidirectional }: {
  id: string; title: string; status: string; caption: string; plannedLabel: string;
  nodes: readonly DiagramNode[]; bidirectional?: boolean; branch?: { title: string; nodes: readonly DiagramNode[] };
}) {
  return <figure className="project-diagram" aria-labelledby={`${id}-title`} aria-describedby={`${id}-caption`} data-architecture-diagram={id}>
    <div className="project-diagram-heading"><h3 id={`${id}-title`}>{title}</h3><span>{status}</span></div>
    <ArchitectureFlow nodes={nodes} plannedLabel={plannedLabel} bidirectional={bidirectional} />
    {branch && <div className="project-diagram-branch"><h4><ArrowReturnRight aria-hidden="true" />{branch.title}</h4><ArchitectureFlow nodes={branch.nodes} plannedLabel={plannedLabel} bidirectional={bidirectional} /></div>}
    <figcaption id={`${id}-caption`}>{caption}</figcaption>
  </figure>;
}
