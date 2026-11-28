import "server-only";

export function getApplicationName(): string {
  return process.env.APP_NAME?.trim() || "mObywatel.ai";
}
