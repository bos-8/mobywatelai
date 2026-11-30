// Local production-browser smoke without paid model calls.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createDocumentQr, createQrFallback } from "../src/schema/qr.ts";
import { ASSISTANT_SCENARIOS } from "../src/schema/demo-scenarios.ts";

const base = new URL(process.env.TEST_BASE_URL || "http://127.0.0.1:3015");
assert.ok(["localhost", "127.0.0.1"].includes(base.hostname), "Only a local app may be tested.");
const executable = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
assert.ok(executable, "An installed Edge browser is required.");
const tempRoot = path.resolve(os.tmpdir()), profile = await mkdtemp(path.join(tempRoot, "mobywatelai-projects-"));
const child = spawn(executable, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--host-resolver-rules=MAP mobywatel-qr.localhost 127.0.0.1", "--no-proxy-server", "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "--disable-sync", "about:blank"], { windowsHide: true, stdio: "ignore" });
let socket, launchError, nextId = 0, modelRequests = 0;
const pending = new Map(), runtimeErrors = [];
child.on("error", error => { launchError = error; });
async function until(check, label, timeout = 15000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { if (launchError) throw launchError; if (await check()) return; await delay(100); }
  throw new Error(`Timed out: ${label}`);
}
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
    pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  assert.ok(!result.exceptionDetails, result.exceptionDetails?.text); return result.result.value;
}
async function click(selector) { await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`); }
async function open(url, selector) {
  await send("Page.navigate", { url: new URL(url, base).href });
  await until(() => evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)}))`), `view ${url}`);
}
async function screenshot(name) {
  const file = path.join(tempRoot, `mobywatelai-${name}.png`);
  await writeFile(file, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
  console.log(`Screenshot: ${file}`);
}
try {
  await until(async () => {
    try {
      const [port] = (await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n");
      const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const target = targets.find(item => item.type === "page");
      if (!target) return false; socket = new WebSocket(target.webSocketDebuggerUrl); return true;
    } catch { return false; }
  }, "Edge startup");
  await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data), waiting = pending.get(message.id);
    if (waiting) { clearTimeout(waiting.timer); pending.delete(message.id); if (message.error) waiting.reject(new Error(message.error.message)); else waiting.resolve(message.result); }
    if (message.method === "Runtime.exceptionThrown") runtimeErrors.push(message.params.exceptionDetails.text);
    if (message.method === "Network.requestWillBeSent" && message.params.request.method === "POST" && message.params.request.url.endsWith("/api/assistant")) modelRequests++;
  });
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  if (base.protocol === "https:") await send("Security.setIgnoreCertificateErrors", { ignore: true });
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await open("/pl/projects", ".project-overview");
  assert.equal(await evaluate("document.querySelectorAll('.project-overview').length"), 2);
  await screenshot("projects-desktop");
  await open("/pl/projects/sos", "[data-project-qr] svg");
  await until(() => evaluate("[...document.querySelectorAll('.project-role img')].every(image=>image.complete && image.naturalWidth>0)"), "loaded role portraits");
  assert.equal(await evaluate("document.querySelectorAll('[data-sos-role]').length"), 3);
  assert.equal(await evaluate("document.querySelector('[data-sos-role=patient] a').getAttribute('href')"), new URL("/pl/qr/document/medical?persona=A12", base).href);
  assert.equal(await evaluate("document.querySelectorAll('[data-sos-use-case]').length"), 2);
  await screenshot("sos-desktop");
  await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 844, deviceScaleFactor: 1, mobile: true });
  for (const locale of ["pl", "en", "de"]) for (const route of ["projects", "projects/sos", "projects/mbielki"]) {
    await open(`/${locale}/${route}`, ".project-heading h1");
    assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true, `${locale}/${route} overflows 320px`);
    assert.equal(await evaluate("document.querySelector('.project-heading').textContent.includes('MISSING_MESSAGE')"), false);
  }
  await open("/pl/projects/mbielki", "[data-scenario]");
  assert.equal(await evaluate("document.querySelectorAll('[data-scenario]').length"), ASSISTANT_SCENARIOS.length);
  await click("[data-scenario=pesel] summary");
  await until(() => evaluate("Boolean(document.querySelector('[data-scenario=pesel] [data-project-qr] svg'))"), "expanded scenario QR");
  await screenshot("bielki-mobile");
  await click("[data-scenario=pesel] [data-demo-link]");
  await until(() => evaluate("document.querySelector('[data-phone-prompt]')?.value.includes('PESEL')"), "prepared question");
  assert.equal(await evaluate("document.querySelectorAll('.phone-assistant-entry').length"), 0);
  assert.equal(await evaluate("Boolean(document.querySelector('[data-search-results]'))"), false);
  assert.equal(await evaluate("document.querySelector('[data-phone-page-title]').textContent"), "Osobisty Bielki");
  await screenshot("bielki-assistant-mobile");
  await delay(500);
  assert.equal(modelRequests, 0, "Opening a demo must not send a model request.");

  await open("/pl/qr/document/medical?persona=A12", "[data-qr-own=emergency] svg");
  assert.equal(await evaluate("Boolean(document.querySelector('[data-qr-countdown]'))"), true);
  for (const [reader, kind] of [["A14", "emergency"], ["A04", "publicContact"]]) {
    await open(`/pl/qr/manual?persona=${reader}`, "[data-qr-manual-input]");
    await until(() => evaluate("Boolean(document.querySelector('.phone-status time')?.textContent.match(/^\\d{2}:\\d{2}$/))"), "phone hydration");
    await click("[data-qr-digit='0']");
    await send("Input.insertText", { text: createQrFallback(createDocumentQr("medical", "A12")) });
    await until(() => evaluate("[...document.querySelectorAll('[data-qr-manual-input]')].every(input=>input.value.length===1)"), "entered fallback digits");
    await click("[data-qr-manual-submit]");
    await until(() => evaluate(`Boolean(document.querySelector('[data-qr-result=${kind}]'))`), `${reader} scan result`);
    assert.equal(await evaluate("document.querySelector('[data-qr-result]').dataset.qrSubject"), "A12");
    assert.equal(await evaluate("Boolean(document.querySelector('[data-health-fields]'))"), reader === "A14");
    assert.equal(await evaluate("document.querySelector('[data-qr-result]').textContent.includes('Magdalena Krawczyk')"), true);
    assert.equal(await evaluate("document.querySelector('[data-qr-result]').textContent.includes('Demencja')"), reader === "A14");
    assert.equal(await evaluate("Boolean(document.querySelector('[data-qr-manual-screen]'))"), false);
  }
  console.log(`PASS: PL/EN/DE pages fit 320px; ${ASSISTANT_SCENARIOS.length} examples; no automatic model calls; doctor vs public ICE scan.`);
  await open("/pl/projects/sos", "[data-project-qr] svg");
  await evaluate("document.documentElement.dataset.theme='dark';document.documentElement.dataset.contrast='high'");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.project-qr')).backgroundColor"), "rgb(255, 255, 255)");
  await screenshot("sos-mobile-high-contrast");
  const hosted = new URL(base); hosted.hostname = "mobywatel-qr.localhost";
  await open(new URL("/pl/projects/sos", hosted).href, "[data-qr-target] svg");
  assert.equal(await evaluate("[...document.querySelectorAll('[data-qr-target]')].every(qr=>new URL(qr.dataset.qrTarget).origin===location.origin)"), true);
  assert.equal(await evaluate("location.hostname"), "mobywatel-qr.localhost");
  await click("[data-sos-role=patient] [data-demo-link]");
  await until(() => evaluate("document.querySelector('[data-phone-app]')?.dataset.phonePersona==='A12'"), "role link on public hostname");
  await open(new URL("/pl/projects/mbielki", hosted).href, "[data-scenario]");
  await click("[data-scenario=pesel] [data-demo-link]");
  await until(() => evaluate("document.querySelector('[data-phone-prompt]')?.value.includes('PESEL')"), "example on public hostname");
  await delay(500);
  assert.equal(await evaluate("new URL(location.href).searchParams.get('scenario')"), "pesel");
  await send("Page.reload");
  await until(() => evaluate("document.querySelector('[data-phone-prompt]')?.value.includes('PESEL')"), "example survives reload");
  assert.equal(await evaluate("new URL(location.href).searchParams.get('scenario')"), "pesel");
  assert.equal(modelRequests, 0);
  console.log("PASS: QR targets follow the public hostname; role links and examples work after reload without automatic model calls.");
  assert.deepEqual(runtimeErrors, []);
} finally {
  for (const waiting of pending.values()) { clearTimeout(waiting.timer); waiting.reject(new Error("Browser closed")); }
  socket?.close(); const exited = new Promise(resolve => child.once("close", resolve));
  if (child.exitCode === null) child.kill(); await Promise.race([exited, delay(3000)]);
  if (path.dirname(profile) !== tempRoot || !path.basename(profile).startsWith("mobywatelai-projects-")) throw new Error("Unsafe test cleanup path");
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
