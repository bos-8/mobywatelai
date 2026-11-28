import { getTranslations } from "next-intl/server";
import { LangSelector } from "@/ui/components/lang-selector";
import { ThemeSelector } from "@/ui/components/theme-selector";
import { ContrastSelector } from "@/ui/components/contrast-selector";
import { NavbarFrame } from "./navbar-frame";
import { PrimaryNavigation } from "./navbar-navigation";
import { layoutStyles } from "./styles";

export async function Navbar({ languageCookieName }: { languageCookieName: string }) {
  const t = await getTranslations("common.navigation");
  return <NavbarFrame>
    <a href="#main-content" className={layoutStyles.skipLink}>{t("skipContent")}</a>
    <div data-navbar-main className={layoutStyles.navbarContent}>
      <PrimaryNavigation />
      <div className={layoutStyles.navbarActions}>
        <div className={layoutStyles.selectors}>
          <LangSelector variant="icon" placement="bottom" cookieName={languageCookieName} />
          <ThemeSelector variant="icon" />
          <ContrastSelector variant="icon" />
        </div>
      </div>
    </div>
  </NavbarFrame>;
}
