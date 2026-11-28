export type NavigationItem = {
  href: "/" | "/about" | "/team";
  label: "home" | "about" | "team";
  icon: "home" | "about" | "team";
  exact?: boolean;
};

const home: NavigationItem = { href: "/", label: "home", icon: "home", exact: true };
const about: NavigationItem = { href: "/about", label: "about", icon: "about" };
const team: NavigationItem = { href: "/team", label: "team", icon: "team" };

export const primaryNavigation: NavigationItem[] = [home, about, team];

export function normalizeNavigationPath(pathname: string): string {
  return pathname.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
}

export function navigationActive(pathname: string, item: NavigationItem): boolean {
  const path = normalizeNavigationPath(pathname);
  const target = normalizeNavigationPath(item.href);
  return path === target || (!item.exact && target !== "/" && path.startsWith(`${target}/`));
}
