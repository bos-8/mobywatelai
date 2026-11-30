/** The browser's public origin is authoritative, including TLS, custom domain and port. */
export function createAppLaunchUrl(path: string, origin: string): string {
  const base = new URL(origin);
  if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || !path.startsWith("/") || path.startsWith("//")) throw new Error("Invalid application launch URL");
  const url = new URL(path, base.origin);
  if (url.origin !== base.origin || url.username || url.password) throw new Error("Application launch must stay on the current origin");
  return url.href;
}
