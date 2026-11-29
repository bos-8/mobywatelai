import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { getMessages } from "next-intl/server";
import { getPreferenceConfig } from "@/server/preferences";
import { HomeWorkspace } from "@/ui/layout/home-workspace";
import "@/ui/layout/home-workspace.css";

export const dynamic = "force-dynamic";

export default async function PhoneLayout({ children }: { children: ReactNode }) {
  const messages = await getMessages();
  const { languageCookieName } = getPreferenceConfig();

  return (
    <NextIntlClientProvider messages={{ common: messages.common, home: messages.home }}>
      <HomeWorkspace languageCookieName={languageCookieName} />
      {children}
    </NextIntlClientProvider>
  );
}
