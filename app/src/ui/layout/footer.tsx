import { getTranslations } from "next-intl/server";
import { existsSync } from "node:fs";
import path from "node:path";
import { APP_BUILD_YEAR, APP_DISPLAY_VERSION } from "@/config/version";
import { LangSelector } from "@/ui/components/lang-selector";
import { ThemeSelector } from "@/ui/components/theme-selector";
import { ContrastSelector } from "@/ui/components/contrast-selector";
import { SystemStatus } from "@/ui/components/system-status";
import { BackToTop } from "@/ui/components/back-to-top";
import { layoutStyles } from "./styles";

export async function Footer({ appName, companyName, languageCookieName }: {
  appName: string; companyName: string; languageCookieName: string;
}) {
  const t = await getTranslations("common.footer");
  const sourceArchive = "public/source/mobywatelai-source.tar.gz";
  const sourceAvailable = existsSync(path.join(process.cwd(), sourceArchive))
    || existsSync(path.join(process.cwd(), "app", sourceArchive));
  return <footer data-shell-footer className={layoutStyles.footer}>
    <div className={layoutStyles.footerContent}>
      <div className={layoutStyles.footerIdentity}>
        <SystemStatus />
        <span className="font-medium">{t("projectAttribution", { project: appName })}</span>
        <span aria-hidden="true" className={layoutStyles.footerSeparator}>•</span>
        <span>{["©", APP_BUILD_YEAR, companyName].filter(Boolean).join(" ")}</span>
        <span aria-hidden="true" className={layoutStyles.footerSeparator}>•</span>
        <a href="/licenses/AGPL-3.0-only.txt" data-project-license target="_blank" rel="noopener noreferrer" aria-label={t("projectLicense")} className={layoutStyles.footerLink}>
          {t("license")}
        </a>
        <span aria-hidden="true" className={layoutStyles.footerSeparator}>•</span>
        {sourceAvailable && <>
          <a href="/source/mobywatelai-source.tar.gz" data-source-download download={`mobywatelai-${APP_DISPLAY_VERSION}-source.tar.gz`} aria-label={t("sourceCodeLabel")} className={layoutStyles.footerLink}>
            {t("sourceCode")}
          </a>
          <span aria-hidden="true" className={layoutStyles.footerSeparator}>•</span>
        </>}
        <span className="tabular-nums">{APP_DISPLAY_VERSION}</span>
      </div>
      <div className={layoutStyles.footerActions}>
        <LangSelector placement="top" cookieName={languageCookieName} className={layoutStyles.footerButton} />
        <ThemeSelector className={layoutStyles.footerButton} />
        <ContrastSelector className={layoutStyles.footerButton} />
        <BackToTop />
      </div>
    </div>
  </footer>;
}
