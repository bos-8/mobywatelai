import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["dev.mobywatelai.local"],
  poweredByHeader: false,
  env: { APP_BUILD_DATE: new Date().toISOString().slice(0, 10).replaceAll("-", "") },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
