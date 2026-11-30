import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { HeartPulse, Hospital, PersonVcard, ShieldCheck } from "react-bootstrap-icons";
import { SOS_PARTICIPANTS, sosParticipantUrl } from "@/schema/demo-scenarios";
import { getDemoPersona } from "@/schema/demo-personas";
import type { AppLocale } from "@/schema/i18n";
import { ProjectHeading } from "@/ui/components/projects/project-heading";
import { DemoLaunch } from "@/ui/components/projects/demo-launch";
import "@/ui/components/projects/projects.css";

export default async function SosProjectPage() {
  const t = await getTranslations("projectSos");
  const locale = await getLocale() as AppLocale;
  return <article className="projects-page">
    <ProjectHeading back={t("back")} eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")}>
      <p className="project-outcome"><HeartPulse aria-hidden="true" />{t("value")}</p>
    </ProjectHeading>
    <section aria-labelledby="sos-roles"><div className="project-section-heading"><h2 id="sos-roles">{t("rolesTitle")}</h2><p>{t("rolesHint")}</p></div>
      <div className="project-role-grid">{SOS_PARTICIPANTS.map(role => {
        const person = getDemoPersona(role.personaId);
        return <section className="project-role" key={role.id} data-sos-role={role.id}>
          <div className="project-role-person"><Image src={person.portrait} width={256} height={336} sizes="56px" alt="" /><div><p className="project-eyebrow">{t(`roles.${role.id}.label`)}</p><h3>{person.name}</h3><p>{t("age", { age: person.age })} · {person.city}</p></div></div>
          <p>{t(`roles.${role.id}.description`)}</p><p className="project-role-access"><ShieldCheck aria-hidden="true" />{t(`roles.${role.id}.access`)}</p>
          <DemoLaunch path={sosParticipantUrl(locale, role.id)} label={t(`roles.${role.id}.open`)} qrLabel={t(`roles.${role.id}.qr`)} hint={t("roleQrHint")} />
        </section>;
      })}</div>
    </section>
    <section className="project-walkthrough" aria-labelledby="sos-steps"><h2 id="sos-steps">{t("stepsTitle")}</h2><ol>{(["patient", "doctor", "citizen"] as const).map(step => <li key={step}><h3>{t(`steps.${step}.title`)}</h3><p>{t(`steps.${step}.text`)}</p></li>)}</ol></section>
    <section className="project-hospital" aria-labelledby="sos-hospital" data-sos-hospital>
      <div className="project-section-heading"><p className="project-eyebrow">{t("hospital.stage")}</p><h2 id="sos-hospital">{t("hospital.title")}</h2><p>{t("hospital.intro")}</p></div>
      <div className="project-scenario-grid">{(["registration", "admission"] as const).map(kind => {
        const Icon = kind === "registration" ? PersonVcard : Hospital;
        return <section className="project-hospital-case" key={kind} data-sos-use-case={kind}>
          <Icon aria-hidden="true" /><h3>{t(`hospital.${kind}.title`)}</h3><p>{t(`hospital.${kind}.description`)}</p>
          <ol>{(["first", "second", "third"] as const).map(step => <li key={step}>{t(`hospital.${kind}.${step}`)}</li>)}</ol>
          <p className="project-hospital-value">{t(`hospital.${kind}.value`)}</p>
        </section>;
      })}</div>
      <p className="project-muted">{t("hospital.scope")}</p><p className="project-muted">{t("hospital.verification")}</p>
    </section>
    <section className="project-access-section" aria-labelledby="sos-access"><h2 id="sos-access">{t("accessTitle")}</h2><div className="project-table-scroll"><table>
      <caption className="sr-only">{t("accessTitle")}</caption><thead><tr><th scope="col">{t("table.data")}</th><th scope="col">{t("table.doctor")}</th><th scope="col">{t("table.citizen")}</th></tr></thead>
      <tbody>{(["contact", "conditions", "medication", "blood"] as const).map(row => <tr key={row}><th scope="row">{t(`table.${row}`)}</th><td>{t(`table.${row}Doctor`)}</td><td>{t(`table.${row}Citizen`)}</td></tr>)}</tbody>
    </table></div><p className="project-muted">{t("scope")}</p></section>
    <aside className="project-important"><h2>{t("safetyTitle")}</h2><p>{t("safety")}</p><a href="https://www.gov.pl/web/numer-alarmowy-112/jak-zglaszac" target="_blank" rel="noopener noreferrer">{t("safetySource")}</a></aside>
  </article>;
}
