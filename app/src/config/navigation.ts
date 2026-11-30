export type NavigationItem = {
  href: "/" | "/about" | "/projects/sos" | "/projects/mbielki";
  label: "home" | "about" | "sos" | "bielki";
  icon: "home" | "about" | "sos" | "bielki";
  exact?: boolean;
};

const home: NavigationItem = { href: "/", label: "home", icon: "home", exact: true };
const about: NavigationItem = { href: "/about", label: "about", icon: "about" };

const sos: NavigationItem = { href: "/projects/sos", label: "sos", icon: "sos" };
const bielki: NavigationItem = { href: "/projects/mbielki", label: "bielki", icon: "bielki" };
export const primaryNavigation: NavigationItem[] = [home, sos, bielki, about];

export function normalizeNavigationPath(pathname: string): string {
  return pathname.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
}

export function navigationActive(pathname: string, item: NavigationItem): boolean {
  const path = normalizeNavigationPath(pathname);
  const target = normalizeNavigationPath(item.href);
  return path === target || (!item.exact && target !== "/" && path.startsWith(`${target}/`));
}
