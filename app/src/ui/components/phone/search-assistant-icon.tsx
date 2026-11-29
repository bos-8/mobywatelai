"use client";

import { useId, type SVGProps } from "react";
import { ChatDots, Search } from "react-bootstrap-icons";

/** Static chat/search mark built from the app's Bootstrap icon set. */
export function SearchAssistantIcon(props: SVGProps<SVGSVGElement>) {
  const mask = useId();
  return <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" data-search-assistant-icon {...props}>
    <defs><mask id={mask} maskUnits="userSpaceOnUse"><rect width="24" height="24" fill="white" /><circle cx="15.5" cy="15.5" r="7" fill="black" /></mask></defs>
    <g mask={`url(#${mask})`}><ChatDots x="0" y="0" style={{ width: 17, height: 17 }} /></g>
    <Search x="9" y="9" style={{ width: 15, height: 15 }} />
  </svg>;
}
