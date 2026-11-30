import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { DEMO_PERSONAS, DEMO_REFERENCE_DATE, DEFAULT_PERSONA_ID } from "../src/schema/demo-personas.ts";
import { getDemoIdentityDocument, getDocumentValidity } from "../src/schema/demo-documents.ts";
import { getDemoDocumentHolder } from "../src/schema/demo-document-holders.ts";
import { getCalendarTasks } from "../src/schema/calendar-tasks.ts";
import { createPersonQr, createQrFallback } from "../src/schema/qr.ts";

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
  const state = await evaluate("JSON.stringify({url: location.href, persona: document.querySelector('[data-phone-app]')?.dataset.phonePersona, focused: document.activeElement?.outerHTML?.slice(0, 250), tasks: !!document.querySelector('[data-phone-tasks]'), details: document.querySelector('[data-document-details]')?.dataset.documentDetails})");
  throw new Error(`Timed out: ${description}; ${state}`);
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
  const holder = getDemoDocumentHolder(persona.id);
  const { home } = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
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
    holder.birthPlace, home.phone.documentDetails.values[holder.citizenship], holder.peselMasked,
    persona.city, identity.number, formatDate(holder.identityIssuedOn), formatDate(identity.validUntil), labels.status[getDocumentValidity(identity.validUntil)],
  ]);
  assert.deepEqual(actual.labels, [labels.fullName, labels.birthDate, home.phone.documentFace.birthPlace, home.phone.documentFace.citizenship, "PESEL", labels.city, labels.documentNumber, home.phone.documentDetails.fields.issuedOn, labels.validUntil, labels.statusLabel]);
  assert.equal(actual.reference, labels.asOf.replace("{date}", formatDate(DEMO_REFERENCE_DATE)));
  assert.equal(actual.back, labels.back);
  const portraitUrl = new URL(actual.portrait, base);
  assert.equal(portraitUrl.searchParams.get("url") || portraitUrl.pathname, persona.portrait);
  assert.equal(actual.focused, true);
  assert.equal(actual.overflow, false);
  assert.equal(await evaluate("(() => { const h=document.querySelector('.phone-app-header');return h.firstElementChild.matches('.phone-app-mark') && h.children[1].matches('.phone-header-title') && !!h.children[1].querySelector('[data-identity-back]') && [...h.querySelector('.phone-app-actions').children].map(e=>e.hasAttribute('data-phone-search')?'search':e.hasAttribute('data-phone-inbox')?'inbox':'notifications').join(',')==='inbox,notifications'; })()"), true);
  const cardHeight = await evaluate("document.querySelector('[data-document-hero=identity]').getBoundingClientRect().height");
  await click("[data-document-toggle-data]");
  const onCard = await evaluate(`(() => {
    const hero = document.querySelector('[data-document-hero=identity]');
    const data = hero.querySelector('[data-document-card-data]');
    return { expanded: hero.querySelector('button[data-document-toggle-data]').getAttribute('aria-expanded'), visible: !data.hidden,
      values: [...data.querySelectorAll('strong')].map(element => element.textContent), overflow: hero.scrollWidth > hero.clientWidth,
      height: hero.getBoundingClientRect().height,
      dataFits: data.getBoundingClientRect().bottom <= hero.querySelector('[data-document-toggle-data]').getBoundingClientRect().top };
  })()`);
  assert.equal(onCard.expanded, "true");
  assert.equal(onCard.visible, true);
  assert.ok(onCard.values.includes(identity.number));
  assert.ok(onCard.values.includes(holder.peselMasked));
  assert.equal(onCard.overflow, false);
  assert.ok(Math.abs(onCard.height - cardHeight) < 0.5, "revealing data must not resize the card");
  if (!onCard.dataFits) {
    console.log("Card geometry:", await evaluate("JSON.stringify({width:innerWidth,hero:document.querySelector('[data-document-hero=identity]').getBoundingClientRect().toJSON(),data:document.querySelector('[data-document-card-data]').getBoundingClientRect().toJSON(),toggle:document.querySelector('[data-document-toggle-data]').getBoundingClientRect().toJSON()})"));
    await writeFile(path.join(tempRoot, "mobywatelai-front-overflow.png"), Buffer.from((await send("Page.captureScreenshot", {format:"png"})).data,"base64"));
  }
  assert.equal(onCard.dataFits, true, "on-card fields must fit above the control");
  await key("Enter", "Enter");
  await until(() => evaluate("document.querySelector('[data-document-toggle-data]').getAttribute('aria-expanded') === 'false' && document.querySelector('[data-document-card-data]').hidden"), "keyboard hides on-card data");
  await evaluate("document.querySelector('[data-phone-document-title]').focus()");
}

async function back() {
  await click("[data-identity-back]");
  await until(() => evaluate("document.activeElement?.matches('[data-phone-document=identity]')"), "restored document focus");
}

async function calendar(persona, category, labels) {
  await click("[data-phone-todo]");
  await until(() => evaluate("Boolean(document.querySelector('[data-phone-tasks]'))"), "tasks page");
  const tasks = getCalendarTasks(persona.id, category);
  const trigger = `[data-calendar-add=${category}]`;
  await click(trigger);
  await until(() => evaluate("Boolean(document.querySelector('[data-calendar-dialog]'))"), "calendar preview");
  assert.equal(await evaluate("document.querySelector('[data-calendar-dialog]').dataset.calendarPersona"), persona.id);
  assert.equal(await evaluate("document.querySelector('.phone-app-content').inert"), true);
  assert.equal(await evaluate("document.activeElement?.matches('[data-calendar-close]')"), true);
  assert.equal(await evaluate("document.querySelector('[data-calendar-dialog]').scrollWidth > document.querySelector('[data-calendar-dialog]').clientWidth"), false);
  assert.deepEqual(await evaluate("[...document.querySelector('[data-calendar-select]').options].map(option => option.value)"), tasks.map(task => task.id));
  for (const task of tasks) {
    await evaluate(`(() => { const select = document.querySelector('[data-calendar-select]'); select.value = ${JSON.stringify(task.id)}; select.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await until(() => evaluate(`document.querySelector('[data-calendar-select]').value === ${JSON.stringify(task.id)}`), "selected calendar deadline");
    const actual = await evaluate(`(() => {
      const link = document.querySelector('[data-calendar-open]');
      return { href: link.href, target: link.target, rel: link.rel, policy: link.referrerPolicy, label: link.textContent,
        title: document.querySelector('[data-calendar-event-title]').textContent, html: document.querySelector('[data-calendar-dialog]').textContent };
    })()`);
    const url = new URL(actual.href);
    assert.equal(url.origin + url.pathname, "https://calendar.google.com/calendar/r/eventedit");
    assert.equal(url.searchParams.get("text"), actual.title);
    assert.ok(actual.title.includes(persona.name));
    assert.equal(url.searchParams.get("dates").split("/")[0], task.date.replaceAll("-", ""));
    assert.equal(actual.target, "_blank");
    assert.ok(actual.rel.includes("noopener") && actual.rel.includes("noreferrer"));
    assert.equal(actual.policy, "no-referrer");
    assert.equal(actual.label, labels.openGoogle);
    assert.ok(actual.html.includes(labels.deadlineNote));
    assert.doesNotMatch(url.href, /lamotrigine|epilepsy|insulin|ICE-|DEMO-A\d+-ID-/);
  }
  const before = await evaluate("window.__calendarTargets.length");
  await click("[data-calendar-open]");
  assert.equal(await evaluate("window.__calendarTargets.length"), before + 1);
  // The test intercepts navigation; no Google account or event is accessed.
  await key("Escape", "Escape");
  await until(() => evaluate(`!document.querySelector('[data-calendar-dialog]') && document.activeElement?.matches(${JSON.stringify(trigger)})`), "calendar cancel and focus restoration");
  await click("[data-phone-page-back]");
  await until(() => evaluate("document.activeElement?.matches('[data-phone-todo]')"), "tasks page back and focus");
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
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `
    window.__calendarTargets = [];
    document.addEventListener('click', event => {
      const link = event.target instanceof Element ? event.target.closest('[data-calendar-open]') : null;
      if (link) { event.preventDefault(); window.__calendarTargets.push(link.href); }
    }, true);
  ` });
  await send("Emulation.setTimezoneOverride", { timezoneId: "America/Los_Angeles" });
  for (const locale of ["pl", "en", "de"]) {
    const { home } = JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`, import.meta.url), "utf8"));
    for (const width of [1280, 768, 390, 320]) {
      await send("Emulation.setDeviceMetricsOverride", { width, height: 1000, deviceScaleFactor: 1, mobile: false });
      await send("Page.navigate", { url: "about:blank" });
      await until(() => evaluate("location.href === 'about:blank'"), "previous page detached");
      await send("Page.navigate", { url: new URL(`/${locale}`, base).href });
      await until(() => evaluate(`document.readyState === 'complete' && location.pathname === '/${locale}' && location.search === '?persona=${DEFAULT_PERSONA_ID}' && Boolean(document.querySelector('[data-phone-document=identity]'))`), "loaded and hydrated app");
      await openDetails(DEMO_PERSONAS.find(persona => persona.id === DEFAULT_PERSONA_ID), locale, home.phone.identityDetails);
      await key("Tab", "Tab", 8);
      // Back belongs to the title group, immediately before the focused heading.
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
      await until(() => evaluate("Boolean(document.querySelector('[data-communications=inbox]'))"), "inbox page");
      await click("[data-phone-page-back]");
      await until(() => evaluate("document.activeElement?.matches('[data-phone-inbox]')"), "inbox return focus");
      const defaultPersona = DEMO_PERSONAS.find(persona => persona.id === DEFAULT_PERSONA_ID);
      await calendar(defaultPersona, "document", home.phone.calendar);
      await calendar(defaultPersona, "vehicle", home.phone.calendar);
    }
    console.log(`PASS: ${locale} identity numbers, expiry, status, keyboard, time zone, contrast and regression at 1280/768/390/320 px.`);
  }

  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: "about:blank" });
  await until(() => evaluate("location.href === 'about:blank'"), "locale tests detached");
  await send("Page.navigate", { url: new URL("/pl", base).href });
  await until(() => evaluate("document.readyState === 'complete' && location.search === '?persona=A04' && Boolean(document.querySelector('.workspace-panel [data-persona-trigger]'))"), "persona picker");
  const { home } = JSON.parse(await readFile(new URL("../src/i18n/pl/home.json", import.meta.url), "utf8"));
  for (const persona of DEMO_PERSONAS) {
    await click(".workspace-panel [data-persona-trigger]");
    await until(() => evaluate("Boolean(document.querySelector('[data-persona-panel]:popover-open'))"), "open person picker");
    await click(`[data-persona-panel]:popover-open [data-persona-pick="${persona.id}"]`);
    await until(() => evaluate(`document.querySelector('[data-phone-persona]')?.dataset.phonePersona === ${JSON.stringify(persona.id)}`), "selected persona");
    if (await evaluate("Boolean(document.querySelector('[data-identity-details]'))")) {
      assert.equal(await evaluate("document.querySelector('[data-identity-details]').dataset.identityPersona"), persona.id);
      await back();
    }
    await calendar(persona, "document", home.phone.calendar);
    if (persona.documents.includes("vehicle")) await calendar(persona, "vehicle", home.phone.calendar);
    assert.equal(await evaluate("document.querySelectorAll('.phone-reminder button button').length"), 0);
    await openDetails(persona, "pl", home.phone.identityDetails);
    // Keep compatible detail views while replacing all data with the newly selected persona.
  }
  console.log(`PASS: all ${DEMO_PERSONAS.length} personas and fresh detail data when changing persona.`);
  await back();
  await click("[data-phone-todo]");
  await until(() => evaluate("Boolean(document.querySelector('[data-phone-tasks]'))"), "tasks before calendar");
  await click("[data-calendar-add=document]");
  await until(() => evaluate("Boolean(document.querySelector('[data-calendar-dialog]'))"), "calendar before persona switch");
  await click(".workspace-panel [data-persona-trigger]");
  await until(() => evaluate("Boolean(document.querySelector('[data-persona-panel]:popover-open'))"), "persona picker while calendar is open");
  await click('[data-persona-panel]:popover-open [data-persona-pick="A01"]');
  await until(() => evaluate("!document.querySelector('[data-calendar-dialog]') && document.querySelector('[data-phone-persona]')?.dataset.phonePersona === 'A01'"), "calendar reset on persona switch");
  console.log(`PASS: Google event previews for all ${DEMO_PERSONAS.length} personas, separate vehicle deadlines, PL/EN/DE, cancellation, focus and persona isolation; no real Google navigation.`);
  const navigatePhone = async relative => {
    await send("Page.navigate", { url: "about:blank" });
    await until(() => evaluate("location.href === 'about:blank'"), "previous deep link detached");
    await send("Page.navigate", { url: new URL(relative, base).href });
    await until(() => evaluate("document.readyState === 'complete' && Boolean(document.querySelector('[data-phone-app]')) && /^\\d{2}:\\d{2}$/.test(document.querySelector('.phone-status time')?.textContent || '')"), `deep link ${relative}`);
    await delay(200);
  };
  const expectUrl = async relative => until(() => evaluate(`location.pathname + location.search === ${JSON.stringify(relative)}`), `URL ${relative}`);
  const reloadPhone = async selector => {
    await evaluate("window.__phoneReloadProbe = true");
    await send("Page.reload");
    await until(() => evaluate(`!window.__phoneReloadProbe && document.readyState === 'complete' && Boolean(document.querySelector(${JSON.stringify(selector)}))`), "reload restores phone view");
    await delay(200);
  };
  await navigatePhone("/de/documents/professional?persona=A19");
  await until(() => evaluate("Boolean(document.querySelector('[data-document-details=professional]'))"), "surgeon deep link");
  assert.equal(await evaluate("document.querySelector('[data-phone-app]').dataset.phonePersona"), "A19");
  await reloadPhone("[data-document-details=professional]");
  await evaluate("window.__phoneWorkspace = document.querySelector('[data-home-workspace]'); true");
  await click("[data-phone-tab=services]");
  await expectUrl("/de/services?persona=A19");
  assert.equal(await evaluate("window.__phoneWorkspace === document.querySelector('[data-home-workspace]')"), true);
  await evaluate("history.back()");
  await expectUrl("/de/documents/professional?persona=A19");
  await until(() => evaluate("Boolean(document.querySelector('[data-document-details=professional]'))"), "browser back restores card");
  assert.equal(await evaluate("window.__phoneWorkspace === document.querySelector('[data-home-workspace]')"), true);
  await evaluate("history.forward()");
  await expectUrl("/de/services?persona=A19");
  await click("[data-phone-tab=qr]");
  await expectUrl("/de/qr?persona=A19");
  await click("[data-qr-start-scan]");
  await expectUrl("/de/qr/scan?persona=A19");
  await click("[data-qr-manual-open]");
  await expectUrl("/de/qr/manual?persona=A19");
  await reloadPhone("[data-qr-manual-screen]");
  assert.equal(await evaluate("document.querySelectorAll('.phone-qr-digits input').length"), 8);
  assert.equal(await evaluate("Boolean(document.querySelector('[data-qr-camera]'))"), false);
  const emergencyDigits = createQrFallback(createPersonQr("emergency", "A16"));
  await click("[data-qr-digit='0']");
  await send("Input.insertText", { text: emergencyDigits });
  await click("[data-qr-manual-submit]");
  await until(() => evaluate("Boolean(document.querySelector('[data-qr-result=emergency]'))"), "manual code opens scanned person result");
  assert.equal(await evaluate("document.querySelector('[data-qr-subject]').dataset.qrSubject"), "A16");
  assert.equal(await evaluate("document.querySelector('[data-phone-app]').dataset.phonePersona"), "A19");
  assert.equal(await evaluate("Boolean(document.querySelector('[data-qr-manual-screen], [data-qr-camera], [data-qr-image]'))"), false);
  assert.equal(await evaluate("document.activeElement?.hasAttribute('data-qr-received')"), true);
  assert.equal(await evaluate("(() => { const footer=document.querySelector('.phone-qr-rescan').getBoundingClientRect();const screen=document.querySelector('[data-phone-qr]').getBoundingClientRect();return Math.abs(footer.bottom-screen.bottom)<1; })()"), true);
  await click("[data-qr-rescan]");
  await expectUrl("/de/qr/scan?persona=A19");
  await until(() => evaluate("Boolean(document.querySelector('[data-qr-image]')) && !document.querySelector('[data-qr-result]')"), "rescan restores capture without old result");
  await navigatePhone("/en/qr/show/medical?persona=A12");
  await until(() => evaluate("Boolean(document.querySelector('[data-qr-own=emergency]'))"), "public contact QR deep link");
  await click('[data-qr-document-choice=identity] input');
  await expectUrl("/en/qr/show/identity?persona=A12");
  await evaluate("history.back()");
  await expectUrl("/en/qr/show/medical?persona=A12");
  await until(() => evaluate("Boolean(document.querySelector('[data-qr-own=emergency]'))"), "browser back restores QR kind");
  await navigatePhone("/pl/documents/medical?persona=A12");
  await reloadPhone("[data-document-details=medical]");
  await click("[data-language-trigger]");
  await click('[data-language-selector][open] [data-language=de]');
  await expectUrl("/de/documents/medical?persona=A12");
  await until(() => evaluate("Boolean(document.querySelector('[data-document-details=medical]'))"), "locale preserves view and persona");
  await navigatePhone("/pl/documents/medical?persona=A02");
  await expectUrl("/pl?persona=A02");
  assert.equal(await evaluate("Boolean(document.querySelector('[data-document-details]'))"), false);
  await navigatePhone("/pl/services?persona=unknown");
  await expectUrl("/pl/services?persona=A04");
  assert.equal(await evaluate("document.querySelector('[data-phone-app]').dataset.phonePersona"), "A04");
  assert.equal((await fetch(new URL("/pl/unknown-phone-view?persona=A04", base))).status, 404);
  console.log("PASS: persona/view deep links, reload, browser Back/Forward, QR scanner/manual/selection, locale preservation and invalid URL fallbacks.");
  await navigatePhone("/pl?persona=A04");
  await click("[data-phone-tab=ai]");
  await expectUrl("/pl/ai?persona=A04");
  await until(() => evaluate("document.activeElement?.hasAttribute('data-phone-prompt') && Boolean(document.querySelector('[data-phone-assistant]'))"), "shared search field focus");
  await click("[data-search-example=documentExample]");
  await until(() => evaluate("Boolean(document.querySelector('[data-search-document=driving]'))"), "local document search without LLM");
  await click("[data-search-document=driving]");
  await until(() => evaluate("Boolean(document.querySelector('[data-document-details=driving]'))"), "open document from shared search");
  await click("[data-document-back]");
  await until(() => evaluate("document.activeElement?.matches('[data-search-document=driving]')"), "return to preserved search result");
  await click(".phone-header-home");
  await until(() => evaluate("Boolean(document.querySelector('[data-phone-document=identity]'))"), "home after search");
  await click("[data-phone-tab=ai]");
  await expectUrl("/pl/ai?persona=A04");
  await until(() => evaluate("Boolean(document.querySelector('[data-search-document=driving]'))"), "AI tab restores same search");
  console.log("PASS: AI tab provides unified search and assistant with preserved query, local search opens assigned document and restores result focus.");
  for (const locale of ["pl", "en", "de"]) {
    await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 800, deviceScaleFactor: 1, mobile: true });
    await navigatePhone(`/${locale}?persona=A04`);
    await click("[data-phone-inbox]");
    await expectUrl(`/${locale}/inbox?persona=A04`);
    assert.equal(await evaluate("document.querySelectorAll('[data-communication-item]').length"), 3);
    await click("[data-communication-item=welcome]");
    await expectUrl(`/${locale}/inbox/welcome?persona=A04`);
    await until(() => evaluate("document.activeElement?.matches('[data-communication-detail] h2')"), "message heading focus");
    assert.equal(await evaluate("document.querySelector('[data-communication-detail]').textContent.includes('Michał')"), true);
    assert.equal(await evaluate("(() => {const e=document.querySelector('.phone-app-scroll');return e.scrollWidth<=e.clientWidth+1})()"), true);
    await click("[data-phone-page-back]");
    await expectUrl(`/${locale}/inbox?persona=A04`);
    await until(() => evaluate("document.activeElement?.matches('[data-communication-item=welcome]')"), "return to message row");
    assert.equal(await evaluate("document.querySelector('[data-communication-item=welcome]').dataset.unread"), "false");
    await click("[data-communications-read-all]");
    assert.equal(await evaluate("document.querySelectorAll('[data-communication-item][data-unread=true]').length"), 0);
    assert.equal(await evaluate("Boolean(document.querySelector('[data-phone-inbox] .phone-notification-dot'))"), false);
    assert.equal(await evaluate("Boolean(document.querySelector('[data-phone-notifications] .phone-notification-dot'))"), true);
    await click("[data-phone-page-back]");
    await expectUrl(`/${locale}?persona=A04`);
    await click("[data-phone-notifications]");
    await expectUrl(`/${locale}/notifications?persona=A04`);
    await click("[data-communication-item=identity]");
    await expectUrl(`/${locale}/notifications/identity?persona=A04`);
    await click("[data-communication-related]");
    await expectUrl(`/${locale}/documents/identity?persona=A04`);
    await click("[data-document-back]");
    await expectUrl(`/${locale}/notifications/identity?persona=A04`);
    await click("[data-phone-page-back]");
    await expectUrl(`/${locale}/notifications?persona=A04`);
    await click("[data-communications-read-all]");
    assert.equal(await evaluate("Boolean(document.querySelector('[data-phone-notifications] .phone-notification-dot'))"), false);
    await click("[data-phone-tab=qr]");
    await expectUrl(`/${locale}/qr?persona=A04`);
    await until(() => evaluate("Boolean(document.querySelector('[data-phone-qr]'))"), "QR before opening inbox");
    await click("[data-phone-inbox]");
    await expectUrl(`/${locale}/inbox?persona=A04`);
    await click("[data-phone-page-back]");
    await expectUrl(`/${locale}/qr?persona=A04`);
    await navigatePhone(`/${locale}/inbox/security?persona=A04`);
    await reloadPhone("[data-communication-detail=security]");
    await click("[data-communication-related]");
    await expectUrl(`/${locale}/services?persona=A04`);
    await until(() => evaluate("document.activeElement?.matches('[data-phone-service=reservePesel]')"), "data protection action focus");
  }
  await navigatePhone("/pl/notifications?persona=A02");
  assert.equal(await evaluate("Boolean(document.querySelector('[data-communication-item=health]'))"), false);
  await navigatePhone("/pl/notifications/health?persona=A02");
  await expectUrl("/pl/notifications?persona=A02");
  await navigatePhone("/pl/inbox?persona=A01");
  assert.equal(await evaluate("document.querySelectorAll('[data-communication-item][data-unread=true]').length"), 3);
  assert.equal((await fetch(new URL("/pl/inbox/unknown?persona=A04", base))).status, 404);
  console.log("PASS: inbox and notifications in PL/EN/DE at 320px, message details, read state and badges, focus, related actions, QR return, deep links, reload and persona-specific health availability.");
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
