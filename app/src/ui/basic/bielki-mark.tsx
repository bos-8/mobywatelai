import type { SVGProps } from "react";

/** Original spread-wing eagle motif, shared by the assistant and its navigation. */
export function BielkiMark(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false" data-bielki-mark {...props}>
    <path fill="currentColor" d="M14 14C10 12 6 8 2 3l1 9 6 5-5-2 2 5 6 2-3 1 5 2 2-7-2-4Zm4 0C22 12 26 8 30 3l-1 9-6 5 5-2-2 5-6 2 3 1-5 2-2-7 2-4Z" />
    <path fill="currentColor" fillRule="evenodd" clipRule="evenodd" d="M13 14v-3a4 4 0 0 1 7-2l4 2-5 2v2l1 6-2 4 2 5-4-2-4 2 2-5-2-4 1-7Zm4.9-3.9a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8Z" />
  </svg>;
}

export function BielkiOrnament({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 500 200" fill="none" aria-hidden="true" focusable="false">
    {[0, 1, 2, 3, 4, 5].map(line => <path key={line} d={`M250 ${135 + line * 8} Q180 ${35 + line * 10} ${25 + line * 15} ${20 + line * 8} M250 ${135 + line * 8} Q320 ${35 + line * 10} ${475 - line * 15} ${20 + line * 8}`} stroke="currentColor" strokeWidth="1.5" />)}
  </svg>;
}
