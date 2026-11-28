import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

const appDirectory = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);

try {
  const arguments_ = process.argv.slice(2);
  if (arguments_.some((argument) => argument !== "--http")) {
    throw new Error("Supported option: --http (otherwise DEV uses HTTPS).");
  }

  process.env.NODE_ENV = "development";
  nextEnv.loadEnvConfig(appDirectory, true);

  if (process.env.APP_ENV && process.env.APP_ENV !== "dev") {
    throw new Error("The DEV launcher requires APP_ENV=dev.");
  }

  const port = process.env.PORT || "3000";
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error("PORT must be an integer from 1 to 65535.");
  }

  const useHttp = arguments_.includes("--http");
  const hostname = new URL(
    process.env.APP_PUBLIC_URL || "https://dev.mobywatelai.local:3000",
  ).hostname;
  const nextArguments = [
    require.resolve("next/dist/bin/next"),
    "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    port,
  ];

  if (!useHttp) {
    const certificateDirectory = path.resolve(
      appDirectory,
      process.env.CERTS_DIR || "../infra/certs",
    );
    const certificate = path.resolve(
      certificateDirectory,
      process.env.TLS_CERT_PEM || "mobywatelai.local.pem",
    );
    const key = path.resolve(
      certificateDirectory,
      process.env.TLS_CERT_KEY || "mobywatelai.local-key.pem",
    );

    if (!existsSync(certificate) || !existsSync(key)) {
      throw new Error(
        "DEV TLS files are missing. Prepare infra/certs or use pnpm dev:http.",
      );
    }

    nextArguments.push(
      "--experimental-https",
      "--experimental-https-cert",
      certificate,
      "--experimental-https-key",
      key,
    );
  }

  console.log(`DEV URL: ${useHttp ? "http" : "https"}://${hostname}:${port}`);

  const child = spawn(process.execPath, nextArguments, {
    cwd: appDirectory,
    env: process.env,
    stdio: "inherit",
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => child.kill(signal));
  }

  child.on("error", () => {
    console.error("Unable to start Next.js. Run pnpm install in app/ first.");
    process.exitCode = 1;
  });
  child.on("exit", (code, signal) => {
    process.exitCode = code ?? (signal === "SIGINT" ? 130 : 1);
  });
} catch (error) {
  console.error(error instanceof Error ? error.message : "DEV startup failed.");
  process.exitCode = 1;
}
