import { getTranslations } from "next-intl/server";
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
  return <footer data-shell-footer className={layoutStyles.footer}>
    <div className={layoutStyles.footerContent}>
      <div className={layoutStyles.footerIdentity}>
        <SystemStatus />
        <span className="font-medium">{t("projectAttribution", { project: appName })}</span>
        <span aria-hidden="true" className={layoutStyles.footerSeparator}>•</span>
        <span>{["©", APP_BUILD_YEAR, companyName].filter(Boolean).join(" ")}</span>
        <span aria-hidden="true" className={layoutStyles.footerSeparator}>•</span>
        <a href="/licenses/modulon-poc.md" target="_blank" rel="noopener noreferrer" aria-label={t("referenceLicense")} className={layoutStyles.footerLink}>
          {t("license")}
        </a>
        <span aria-hidden="true" className={layoutStyles.footerSeparator}>•</span>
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
