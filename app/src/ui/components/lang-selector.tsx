"use client";

import { useEffect, useId, useRef, useState, useTransition, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown, ChevronUp, Translate } from "react-bootstrap-icons";
import { LANGUAGE_COOKIE_KEY, persistLanguage } from "@/cookies";
import { usePathname, useRouter } from "@/i18n/navigation";
import { DEFAULT_LOCALE, LOCALE_META, isAppLocale, type AppLocale } from "@/schema/i18n";
import { Button, Tooltip } from "@/ui/basic";
import { basicStyles, buttonTones, cx } from "@/ui/basic/styles";
import { selectorStyles } from "./styles";
import { LocaleFlag } from "./locale-flag";
import { useHydrated } from "./use-hydrated";

export type LangSelectorProps = {
  cookieName?: string;
  variant?: "icon" | "text";
  placement?: "top" | "bottom";
  className?: string;
  tooltipTopLayer?: boolean;
};

/** Compact details/summary dropdown, following Modulon's TablePageSize. */
export function LangSelector({ variant = "text", cookieName = LANGUAGE_COOKIE_KEY, placement = variant === "icon" ? "bottom" : "top", className, tooltipTopLayer = false }: LangSelectorProps) {
  const requestedLocale = useLocale();
  const t = useTranslations("common");
  const locale = isAppLocale(requestedLocale) ? requestedLocale : DEFAULT_LOCALE;
  const current = LOCALE_META.find(item => item.code === locale)!;
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const ready = useHydrated();
  const details = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const focusIntent = useRef<"first" | "last" | null>(null);
  const menuId = useId();
  const Chevron = placement === "top" ? ChevronUp : ChevronDown;

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (details.current?.open && event.target instanceof Node && !details.current.contains(event.target)) {
        details.current.open = false;
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  function options() {
    return Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? []);
  }

  function closeMenu() {
    if (details.current) details.current.open = false;
    trigger.current?.focus({ preventScroll: true });
  }

  function selectLanguage(nextLocale: AppLocale) {
    closeMenu();
    if (nextLocale === locale) return;
    persistLanguage(nextLocale, cookieName);
    startTransition(() => {
      router.replace(`${pathname}${window.location.search}${window.location.hash}`, { locale: nextLocale, scroll: false });
    });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDetailsElement>) {
    if (event.key === "Escape" && details.current?.open) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
      return;
    }
    if (event.target === trigger.current && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      const first = event.key === "ArrowDown";
      if (details.current?.open) {
        const items = options();
        items[first ? 0 : items.length - 1]?.focus();
      } else if (details.current) {
        focusIntent.current = first ? "first" : "last";
        details.current.open = true;
      }
      return;
    }
    if (!details.current?.open || event.target === trigger.current) return;
    const items = options();
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    let nextIndex: number;
    if (event.key === "ArrowDown") nextIndex = (index + 1) % items.length;
    else if (event.key === "ArrowUp") nextIndex = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;
    else {
      if (event.key === "Tab") closeMenu();
      return;
    }
    event.preventDefault();
    items[nextIndex]?.focus();
  }

  return <Tooltip as="div" content={t("language")} placement={placement} disabled={open} className={className} tooltipClassName="language-selector-tooltip" topLayer={tooltipTopLayer}>
    <details ref={details} data-language-selector data-placement={placement}
    inert={!ready || pending} aria-disabled={!ready || pending || undefined}
    className="group/language relative w-full shrink-0" onKeyDown={onKeyDown}
    onToggle={event => {
      setOpen(event.currentTarget.open);
      if (!event.currentTarget.open) return;
      const items = options();
      const index = focusIntent.current === "first" ? 0 : focusIntent.current === "last" ? items.length - 1 : LOCALE_META.findIndex(item => item.code === locale);
      items[index]?.focus({ preventScroll: true });
      focusIntent.current = null;
    }}>
    <summary ref={trigger} data-language-trigger tabIndex={!ready || pending ? -1 : undefined}
      className={cx(basicStyles.button, buttonTones.main, selectorStyles[variant], selectorStyles.languageTrigger,
        variant === "icon" ? selectorStyles.languageIcon : "w-full")}
      aria-label={`${t("language")}: ${current.label}`} aria-haspopup="menu" aria-controls={menuId}
      aria-busy={pending}>
      {variant === "icon" ? <Translate aria-hidden="true" className={selectorStyles.symbol} /> :
        <span lang={current.code} aria-hidden="true" className={selectorStyles.languageLabel}>
          <LocaleFlag locale={current.code} />{current.label}
        </span>}
      <Chevron aria-hidden="true" data-language-chevron className={selectorStyles.languageChevron} />
    </summary>
    <div ref={menu} id={menuId} data-language-menu role="menu" aria-label={t("language")}
      className={cx(selectorStyles.languageMenu, placement === "top" ? "bottom-full mb-1" : "top-full mt-1")}>
      {LOCALE_META.map(item => <Button key={item.code} type="button" role="menuitemradio" size="sm"
        tone={locale === item.code ? "accent" : "ghost"} data-language={item.code}
        aria-checked={locale === item.code} aria-label={t(`languageSwitchTo.${item.code}`)} lang={item.code}
        disabled={pending} className={selectorStyles.languageOption} onClick={() => selectLanguage(item.code)}>
        <LocaleFlag locale={item.code} className="h-2.5 w-5" />
        <span className="min-w-0 flex-1">{item.label}</span>
        <span aria-hidden="true" className="size-3 shrink-0">{locale === item.code && <Check className="size-3" />}</span>
      </Button>)}
    </div>
    </details>
  </Tooltip>;
}
