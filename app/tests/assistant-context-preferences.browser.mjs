// Local production-browser smoke without paid model calls.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const base = new URL(process.env.TEST_BASE_URL || "http://127.0.0.1:3015");
assert.ok(["localhost", "127.0.0.1"].includes(base.hostname), "Only a local app may be tested.");
const executable = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
assert.ok(executable, "An installed Edge browser is required.");
const tempRoot = path.resolve(os.tmpdir()), profile = await mkdtemp(path.join(tempRoot, "mobywatelai-preferences-context-"));
const child = spawn(executable, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "--disable-sync", "about:blank"], { windowsHide: true, stdio: "ignore" });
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
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:850,deviceScaleFactor:1,mobile:true});
  async function go(url,selector){await open(url,selector);await until(()=>evaluate(`location.pathname===${JSON.stringify(new URL(url,base).pathname)}`),'route');await delay(100);}
  async function ask(message,selector){await until(()=>evaluate(`document.activeElement?.matches('[data-phone-prompt]') && !document.activeElement.disabled`),'composer focus');await send('Input.insertText',{text:message});await until(()=>evaluate(`!document.querySelector('.phone-composer button').disabled`),'send');await click('.phone-composer button');await until(()=>evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)}))`),'response');await until(()=>evaluate(`!document.querySelector('[data-assistant-confirm]') || !document.querySelector('[data-assistant-confirm]').disabled`),'proposal ready');}
  async function ready(){await until(()=>evaluate(`!document.querySelector('[data-phone-prompt]').disabled && !document.querySelector('[data-assistant-confirmation]')`),'turn complete');}
  await go('/pl/more/appearance?persona=A04','[data-setting-theme]:not([disabled])');
  await evaluate(`(()=>{const select=document.querySelector('[data-setting-theme]');select.value='dark';select.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await go('/pl/ai?persona=A04','[data-phone-prompt]');
  await ask('Za ciemno','[data-preference-proposal="theme"]');
  assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('[data-assistant-confirmation] button')).map(button=>button.textContent)`),['Tak','Nie']);
  await screenshot('theme-proposal-light-320');await click('[data-assistant-confirm]');await ready();
  await go('/pl/more/appearance?persona=A04','[data-setting-theme]:not([disabled])');assert.equal(await evaluate(`document.querySelector('[data-setting-theme]').value`),'light');
  await go('/pl/ai?persona=A04','[data-phone-prompt]');
  await ask('Aplikacja jest za jasna','[data-preference-proposal="theme"]');await click('[data-assistant-confirm]');await ready();
  await go('/pl/more/appearance?persona=A04','[data-setting-theme]:not([disabled])');assert.equal(await evaluate(`document.querySelector('[data-setting-theme]').value`),'dark');
  await go('/pl/ai?persona=A04','[data-phone-prompt]');
  const original='Hello, can you help me with my document?';
  await ask(original,'[data-preference-proposal="language"]');
  assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('[data-assistant-confirmation] button')).map(button=>button.textContent)`),['Yes','No']);
  await click('[data-assistant-cancel]');await ready();assert.equal(await evaluate('location.pathname'),'/pl/ai');
  await ask('Zmień język na angielski','[data-preference-proposal="language"]');await screenshot('language-proposal-english-320');
  const oldContext=await evaluate(`sessionStorage.getItem('mobywatelai_chat_context')`);
  await click('[data-assistant-confirm]');
  await until(()=>evaluate(`location.pathname==='/en/ai' && document.documentElement.lang==='en' && document.querySelector('[data-assistant-answer]')?.textContent.includes(${JSON.stringify(original)}) && !document.querySelector('[data-assistant-confirmation]')`),'language changed with history retained');
  assert.match(await evaluate('location.search'),/persona=A04/);
  assert.notEqual(await evaluate(`sessionStorage.getItem('mobywatelai_chat_context')`),oldContext);
  const count=await evaluate(`document.querySelectorAll('.phone-assistant-entry').length`);
  await send('Page.reload');
  await until(()=>evaluate(`document.querySelectorAll('.phone-assistant-entry').length===${count} && document.activeElement?.matches('[data-phone-prompt]')`),'translated conversation survives reload');
  await ask('Hallo, ich möchte meinen Ausweis prüfen','[data-preference-proposal="language"]');
  assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('[data-assistant-confirmation] button')).map(button=>button.textContent)`),['Ja','Nein']);
  await click('[data-assistant-confirm]');
  await until(()=>evaluate(`location.pathname==='/de/ai' && document.documentElement.lang==='de' && document.querySelector('[data-assistant-answer]')?.textContent.includes(${JSON.stringify(original)}) && !document.querySelector('[data-assistant-confirmation]')`),'German change preserves original thread');
  console.log('PASS: theme light/dark, language decline/approval, PL→EN→DE with history, persona/path and reload continuity');
  await send('Network.clearBrowserCookies');
  await go('/pl/ai?persona=A12','[data-phone-prompt]');
  await ask('Gdzie jestem?','[data-chat-emergency-contact]');await ready();
  const response=await evaluate(`document.querySelector('.phone-assistant-entry[data-role="assistant"] p').textContent`);
  assert.match(response,/Pani Ireno/);assert.match(response,/Magdalena Krawczyk/);assert.match(response,/Nie znam.*lokalizacji/i);assert.doesNotMatch(response,/Opole|jesteś bezpieczna|ma Pani demencję/i);
  assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),true);
  await screenshot('irena-location-family-contact-320');
  await click('[data-chat-emergency-contact]');
  await until(()=>evaluate(`document.activeElement?.matches('[data-health-contact]')`),'direct focus on saved ICE contact');
  assert.match(await evaluate(`document.querySelector('[data-health-contact]').textContent`),/Magdalena Krawczyk/);
  assert.equal(await evaluate(`(()=>{const contact=document.querySelector('[data-health-contact]').getBoundingClientRect(),app=document.querySelector('.phone-app-scroll').getBoundingClientRect();return contact.top>=app.top && contact.bottom<=app.bottom;})()`),true);
  await click('[data-document-back]');await until(()=>evaluate(`Boolean(document.querySelector('[data-chat-emergency-contact]')) && !document.querySelector('[data-document-details]')`),'return to the same care conversation');
  await evaluate(`document.querySelector('[data-phone-prompt]').focus()`);
  await ask('Nagle nie wiem gdzie jestem','[data-assistant-answer] a[href="tel:112"], .phone-safety-notice a[href="tel:112"], a[href="tel:112"]');await ready();
  assert.match(await evaluate(`Array.from(document.querySelectorAll('.phone-assistant-entry[data-role="assistant"] p')).at(-1).textContent`),/112/);
  console.log('PASS: dementia context routes to actual saved daughter, no invented GPS, direct contact focus/back and sudden-disorientation priority');
  assert.equal(modelRequests,12,'Only expected local proposal/support API requests should occur');
  assert.deepEqual(runtimeErrors,[]);
  assert.doesNotMatch(await evaluate(`document.querySelector('[data-assistant-answer]').textContent`),/offer_choices|prepare_preferences/);
  console.log('PASS: no raw tool prose, no runtime errors; all tested turns use local app support/proposals');
} finally {
  for (const waiting of pending.values()) { clearTimeout(waiting.timer); waiting.reject(new Error("Browser closed")); }
  socket?.close(); const exited = new Promise(resolve => child.once("close", resolve));
  if (child.exitCode === null) child.kill(); await Promise.race([exited, delay(3000)]);
  if (path.dirname(profile) !== tempRoot || !path.basename(profile).startsWith("mobywatelai-preferences-context-")) throw new Error("Unsafe test cleanup path");
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
