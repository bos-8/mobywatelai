"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "@/ui/basic/styles";
import { layoutStyles } from "./styles";

/** Keep anchor targets clear of the single sticky navigation row. */
export function NavbarFrame({ children, className }: { children: ReactNode; className?: string }) {
  const frame = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (frame.current) {
        document.documentElement.style.setProperty("--navigation-height", `${frame.current.getBoundingClientRect().height}px`);
      }
    });
    if (frame.current) observer.observe(frame.current);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--navigation-height");
    };
  }, []);
  return <header ref={frame} data-navbar className={cx(layoutStyles.navbar, className)}>{children}</header>;
}
