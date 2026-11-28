import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { getApplicationName } from "@/server/application";
import { isAppLocale } from "@/schema/i18n";
import { getPreferenceConfig, getPreferences } from "@/server/preferences";
import { ThemeProvider } from "@/ui/components/theme-provider";
import { ContrastProvider } from "@/ui/components/contrast-provider";
import { Navbar } from "@/ui/layout/navbar";
import { Footer } from "@/ui/layout/footer";
import "../globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content" };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "common.metadata" });
  return {
    title: getApplicationName(),
    description: t("description"),
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  const config = getPreferenceConfig();
  const preferences = await getPreferences();
  const messages = await getMessages({ locale });
  const appName = getApplicationName();
  return (
    <html lang={locale} data-theme={preferences.theme === "system" ? undefined : preferences.theme}
      data-contrast={preferences.contrast} suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider locale={locale} messages={{ common: messages.common }}>
          <ThemeProvider cookieName={config.themeCookieName} cookieDomain={config.cookieDomain}>
            <ContrastProvider cookieName={config.contrastCookieName} cookieDomain={config.cookieDomain}>
              <Navbar languageCookieName={config.languageCookieName} />
              <main id="main-content" tabIndex={-1} className="flex min-w-0 flex-1 flex-col">{children}</main>
              <Footer appName={appName} companyName={process.env.APP_COMPANY_NAME?.trim() || ""} languageCookieName={config.languageCookieName} />
            </ContrastProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
