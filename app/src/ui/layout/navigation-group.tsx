"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { HouseDoor, InfoCircle, HeartPulse } from "react-bootstrap-icons";
import { BielkiMark } from "@/ui/basic/bielki-mark";
import { Link } from "@/i18n/navigation";
import { navigationActive, type NavigationItem } from "@/config/navigation";
import { cx } from "@/ui/basic/styles";
import { layoutStyles } from "./styles";

const icons = { home: HouseDoor, about: InfoCircle, sos: HeartPulse, bielki: BielkiMark };

/** Shared main navigation with an active indicator and decorative separators. */
export function NavigationGroup({ items, pathname, label, variant = "primary", onNavigate }: {
  items: NavigationItem[]; pathname: string; label: string; variant?: "primary" | "mobile"; onNavigate?: () => void;
}) {
  const t = useTranslations("common.navigation");
  const nav = useRef<HTMLElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const signature = items.map(item => item.href).join("|");
  useLayoutEffect(() => {
    const element = nav.current, marker = indicator.current;
    if (!element || !marker) return;
    const position = () => {
      const active = element.querySelector<HTMLElement>("[aria-current]");
      if (!active || !element.getBoundingClientRect().width) { delete element.dataset.indicator; marker.style.opacity = "0"; return; }
      const target = active.getBoundingClientRect(), bounds = element.getBoundingClientRect();
      marker.style.transitionDuration = element.dataset.indicator === "ready" ? "" : "0ms";
      marker.style.width = `${target.width}px`;
      marker.style.transform = `translateX(${target.left - bounds.left + element.scrollLeft - element.clientLeft}px)`;
      marker.style.opacity = "1"; element.dataset.indicator = "ready";
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(element); element.querySelectorAll("a").forEach(item => observer.observe(item));
    element.addEventListener("scroll", position, { passive: true });
    return () => { observer.disconnect(); element.removeEventListener("scroll", position); };
  }, [pathname, signature, variant]);

  return <nav ref={nav} aria-label={label} data-navigation-group={variant} className={cx(layoutStyles.navGroup, variant === "primary" ? layoutStyles.navPrimary : layoutStyles.navMobile)}>
    {variant !== "mobile" && <span ref={indicator} aria-hidden="true" className={layoutStyles.navIndicator} />}
    {items.map((item, index) => {
      const Icon = icons[item.icon], text = t(item.label);
      const active = navigationActive(pathname, item);
      const attributes = { "aria-current": active ? "page" as const : undefined,
        "aria-label": text, title: text, className: cx(layoutStyles.navItem, active && layoutStyles.navItemActive), onClick: onNavigate };
      const content = <><Icon aria-hidden="true" focusable="false" className="size-[18px] shrink-0" /><span className="navbar-link-label">{text}</span></>;
      return <Fragment key={item.href}>
        {index > 0 && <span aria-hidden="true" data-navbar-separator className={variant === "primary" ? layoutStyles.navSeparator : layoutStyles.navMobileSeparator} />}
        <Link {...attributes} href={item.href}>{content}</Link>
      </Fragment>;
    })}
  </nav>;
}
