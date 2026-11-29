import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";
import path from "node:path";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  output: process.env.CONTAINER_BUILD === "1" ? "standalone" : undefined,
  outputFileTracingRoot: path.resolve(import.meta.dirname, ".."),
  allowedDevOrigins: [
    "dev.mobywatelai.local",
    "127.0.0.1",
    "[::1]",
    ...Object.values(networkInterfaces()).flatMap(addresses =>
      (addresses || []).filter(address => address.family === "IPv4" && !address.internal).map(address => address.address),
    ),
  ],
  poweredByHeader: false,
  env: { APP_BUILD_DATE: new Date().toISOString().slice(0, 10).replaceAll("-", "") },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
