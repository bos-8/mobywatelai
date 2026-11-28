import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { DEMO_PERSONAS, DEMO_REFERENCE_DATE, DEFAULT_PERSONA_ID } from "../src/schema/demo-personas.ts";
import { getDemoIdentityDocument, getDocumentValidity } from "../src/schema/demo-documents.ts";

// Run against an already running local app; no browser package or external service is required.
const base = new URL(process.env.TEST_BASE_URL || "http://localhost:3000");
assert.ok(["http:", "https:"].includes(base.protocol) && ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname));
assert.ok(!base.username && !base.password);
const executable = process.env.EDGE_BINARY || [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
assert.ok(executable && existsSync(executable), "An installed Edge browser is required.");
const tempRoot = path.resolve(os.tmpdir());
const profile = await mkdtemp(path.join(tempRoot, "mobywatelai-identity-"));
const child = spawn(executable, [
  "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
  "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "--disable-sync", "about:blank",
], { windowsHide: true, stdio: "ignore" });
let launchError;
child.on("error", error => { launchError = error; });
let socket;
const pending = new Map();
const runtimeErrors = [];
let nextId = 0;

async function until(check, description) {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (launchError) throw launchError;
    if (await check()) return;
    await delay(50);
  }
  throw new Error(`Timed out: ${description}`);
}

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  assert.ok(!result.exceptionDetails, result.exceptionDetails?.text);
  return result.result.value;
}

async function click(selector) {
  await evaluate(`(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element) throw new Error('Missing control'); element.focus(); element.click(); })()`);
}

async function key(key, code = key, modifiers = 0) {
  const windowsVirtualKeyCode = { Tab: 9, Enter: 13, Escape: 27 }[key];
  await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, modifiers, windowsVirtualKeyCode, ...(key === "Enter" ? { text: "\r" } : {}) });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, modifiers, windowsVirtualKeyCode });
}

async function openDetails(persona, locale, labels) {
  const identity = getDemoIdentityDocument(persona.id);
  const formatDate = date => new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00.000Z`));
  await click('[data-phone-document="identity"]');
  await until(() => evaluate("Boolean(document.querySelector('[data-identity-details]'))"), "identity details");
  const actual = await evaluate(`(() => {
    const root = document.querySelector('[data-identity-details]');
    return { persona: root.dataset.identityPersona, values: [...root.querySelectorAll('.ui-card-fields strong')].map(el => el.textContent),
      labels: [...root.querySelectorAll('.ui-card-fields small')].map(el => el.textContent),
      portrait: root.querySelector('img').getAttribute('src'), reference: root.querySelector('[data-identity-reference]').textContent, focused: document.activeElement === document.querySelector('[data-phone-document-title]'),
      overflow: root.scrollWidth > root.clientWidth, back: document.querySelector('[data-identity-back]').getAttribute('aria-label') };
  })()`);
  assert.equal(actual.persona, persona.id);
  assert.deepEqual(actual.values, [
    persona.name,
    formatDate(persona.birthDate),
    persona.city, identity.number, formatDate(identity.validUntil), labels.status[getDocumentValidity(identity.validUntil)],
  ]);
  assert.deepEqual(actual.labels, [labels.fullName, labels.birthDate, labels.city, labels.documentNumber, labels.validUntil, labels.statusLabel]);
  assert.equal(actual.reference, labels.asOf.replace("{date}", formatDate(DEMO_REFERENCE_DATE)));
  assert.equal(actual.back, labels.back);
  const portraitUrl = new URL(actual.portrait, base);
  assert.equal(portraitUrl.searchParams.get("url") || portraitUrl.pathname, persona.portrait);
  assert.equal(actual.focused, true);
  assert.equal(actual.overflow, false);
}

async function back() {
  await click("[data-identity-back]");
  await until(() => evaluate("document.activeElement?.matches('[data-phone-document=identity]')"), "restored document focus");
}

try {
  let port;
  await until(async () => {
    try { port = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]); return Boolean(port); }
    catch { return false; }
  }, "browser debugging port");
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(targets.find(target => target.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    if (message.method === "Runtime.exceptionThrown") runtimeErrors.push(message.params.exceptionDetails.text);
    const waiting = pending.get(message.id);
    if (!waiting) return;
    pending.delete(message.id);
    clearTimeout(waiting.timer);
    if (message.error) waiting.reject(new Error(message.error.message)); else waiting.resolve(message.result);
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setTimezoneOverride", { timezoneId: "America/Los_Angeles" });
  for (const locale of ["pl", "en", "de"]) {
    const { home } = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
    for (const width of [1280, 768, 390, 320]) {
      await send("Emulation.setDeviceMetricsOverride", { width, height: 1000, deviceScaleFactor: 1, mobile: false });
      await send("Page.navigate", { url: new URL(`/${locale}`, base).href });
      await until(() => evaluate("document.readyState === 'complete' && Boolean(document.querySelector('[data-phone-document=identity]'))"), "loaded app");
      await openDetails(DEMO_PERSONAS.find(persona => persona.id === DEFAULT_PERSONA_ID), locale, home.phone.identityDetails);
      await key("Tab", "Tab", 8);
      assert.equal(await evaluate("document.activeElement?.hasAttribute('data-identity-back')"), true);
      await key("Enter", "Enter");
      await until(() => evaluate("document.activeElement?.matches('[data-phone-document=identity]')"), "keyboard return");
      await openDetails(DEMO_PERSONAS.find(persona => persona.id === DEFAULT_PERSONA_ID), locale, home.phone.identityDetails);
      await key("Escape", "Escape");
      await until(() => evaluate("document.activeElement?.matches('[data-phone-document=identity]')"), "Escape return");
      await evaluate("document.documentElement.dataset.theme = 'dark'; document.documentElement.dataset.contrast = 'high'");
      await openDetails(DEMO_PERSONAS.find(persona => persona.id === DEFAULT_PERSONA_ID), locale, home.phone.identityDetails);
      await back();
      assert.equal(await evaluate("document.querySelector('[data-phone-prompt]').maxLength"), 2000);
      await click('[data-phone-document="driving"]');
      await until(() => evaluate("Boolean(document.querySelector('[data-document-details=driving]'))"), "driving details");
      await click("[data-document-back]");
      await until(() => evaluate("document.activeElement?.matches('[data-phone-document=driving]')"), "driving return focus");
      await click(`.phone-app-header button[aria-label="${home.phone.inbox}"]`);
      await until(() => evaluate("Boolean(document.querySelector('[data-phone-notice-description]'))"), "unchanged unavailable action");
      assert.equal(await evaluate("document.querySelector('[data-phone-notice-description]').textContent"), home.phone.featureUnavailable);
      await click(".phone-notice button");
    }
    console.log(`PASS: ${locale} identity numbers, expiry, status, keyboard, time zone, contrast and regression at 1280/768/390/320 px.`);
  }

  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: new URL("/pl", base).href });
  await until(() => evaluate("document.readyState === 'complete' && Boolean(document.querySelector('[data-persona-trigger]'))"), "persona picker");
  const { home } = JSON.parse(await readFile(new URL("../src/i18n/pl/home.json", import.meta.url), "utf8"));
  for (const persona of DEMO_PERSONAS) {
    await click("[data-persona-trigger]");
    await until(() => evaluate("Boolean(document.querySelector('[data-persona-panel]:popover-open'))"), "open person picker");
    await click(`[data-persona-pick="${persona.id}"]`);
    await until(() => evaluate(`document.querySelector('[data-phone-persona]')?.dataset.phonePersona === ${JSON.stringify(persona.id)}`), "selected persona");
    assert.equal(await evaluate("Boolean(document.querySelector('[data-identity-details]'))"), false);
    await openDetails(persona, "pl", home.phone.identityDetails);
    // Change the next persona while details are open: stale data must not survive the change.
  }
  console.log("PASS: all 18 personas and reset of open details when changing persona.");
  const screenshot = path.join(tempRoot, `mobywatelai-identity-${Date.now()}.png`);
  await writeFile(screenshot, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
  console.log(`Screenshot: ${screenshot}`);
  assert.deepEqual(runtimeErrors, [], "Browser runtime errors");
} finally {
  for (const waiting of pending.values()) { clearTimeout(waiting.timer); waiting.reject(new Error("Browser closed")); }
  socket?.close();
  const exited = new Promise(resolve => child.once("close", resolve));
  if (child.exitCode === null) child.kill();
  await Promise.race([exited, delay(3000)]);
  if (path.dirname(profile) !== tempRoot || !path.basename(profile).startsWith("mobywatelai-identity-")) throw new Error("Unsafe browser profile cleanup path");
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
