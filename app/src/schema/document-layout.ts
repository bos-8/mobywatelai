export const DOCUMENT_LAYOUTS = ["stack", "carousel", "vertical", "list", "grid"] as const;
export type DocumentLayout = typeof DOCUMENT_LAYOUTS[number];
