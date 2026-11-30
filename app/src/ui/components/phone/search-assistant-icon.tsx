"use client";

import type { SVGProps } from "react";
import { Search } from "react-bootstrap-icons";
import { BielkiMark } from "@/ui/basic/bielki-mark";

/** One eagle mark for AI, with a small search badge for the shared entry point. */
export function SearchAssistantIcon(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 38 36" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false" data-search-assistant-icon {...props}>
    <BielkiMark x="0" y="0" width="30" height="30" style={{ width: 30, height: 30 }} />
    <Search x="24" y="22" width="14" height="14" style={{ width: 14, height: 14 }} />
  </svg>;
}
