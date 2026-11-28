"use client";

import { List } from "react-bootstrap-icons";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { primaryNavigation } from "@/config/navigation";
import { NavigationGroup } from "./navigation-group";
import { NavbarPopover } from "./navbar-popover";

export function PrimaryNavigation() {
  const t = useTranslations("common.navigation");
  const pathname = usePathname();
  return <>
    <div className="hidden min-w-0 @min-[768px]/navbar:block">
      <NavigationGroup items={primaryNavigation} pathname={pathname} label={t("primary")} />
    </div>
    <NavbarPopover label={t("menu")} icon={<List aria-hidden="true" className="size-5" />} className="@min-[768px]/navbar:hidden" align="left">
      <NavigationGroup items={primaryNavigation} pathname={pathname} label={t("primary")} variant="mobile" />
    </NavbarPopover>
  </>;
}
