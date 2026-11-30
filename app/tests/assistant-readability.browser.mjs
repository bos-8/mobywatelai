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
const tempRoot = path.resolve(os.tmpdir()), profile = await mkdtemp(path.join(tempRoot, "mobywatelai-readability-"));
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
  async function normalContrast(locale){
    await go(`/${locale}/more/appearance?persona=A04`,'[data-setting-contrast]:not([disabled])');
    await evaluate(`(()=>{const input=document.querySelector('[data-setting-contrast]');input.value='normal';input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await until(()=>evaluate(`document.documentElement.dataset.contrast!=='high'`),'normal contrast restored');
  }
  async function ask(message){
    await until(()=>evaluate(`document.activeElement?.matches('[data-phone-prompt]') && !document.activeElement.disabled`),'composer ready');
    await send('Input.insertText',{text:message});
    await until(()=>evaluate(`!document.querySelector('.phone-composer button').disabled`),'send ready');
    await click('.phone-composer button');
    await until(()=>evaluate(`Boolean(document.querySelector('[data-readability-proposal] button:not([disabled])'))`),'immediate readability question');
  }
  for(const [locale,message]of [['pl','Nie widze tekstów w aplikacji możesz coś z tym zrobić?'],['en',"I can't read the app text"],['de','Ich kann den Text in der App nicht lesen']]){
    const copy=JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`,import.meta.url),'utf8')).home.phone.chat.readability;
    await normalContrast(locale);
    await go(`/${locale}/ai?persona=A04`,'[data-phone-prompt]');
    await ask(message);
    await until(()=>evaluate(`document.activeElement?.matches('[data-assistant-confirm]')`),'Yes button focus');
    assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('[data-readability-proposal] button')).map(el=>el.textContent)`),[copy.yes,copy.no]);
    assert.equal(await evaluate(`document.querySelector('.phone-assistant-entry[data-role="assistant"] p').textContent`),copy.question);
    assert.equal(await evaluate(`Boolean(document.querySelector('.phone-assistant-entry[data-role="assistant"] time[datetime]'))`),true);
    assert.equal(await evaluate(`document.querySelector('[data-phone-prompt]').disabled`),true);
    assert.doesNotMatch(await evaluate(`document.querySelector('[data-assistant-answer]').textContent`),/offer_choices|prepare_preferences/);
    assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),true);
    if(locale==='pl'){
      await screenshot('readability-first-question-320');
      await click('[data-assistant-cancel]');
      await until(()=>evaluate(`!document.querySelector('[data-assistant-confirmation]') && !document.querySelector('[data-phone-prompt]').disabled`),'No completes without another question');
      assert.equal(await evaluate(`document.documentElement.dataset.contrast==='high'`),false);
      assert.equal(await evaluate(`Array.from(document.querySelectorAll('.phone-assistant-entry[data-role="assistant"] p')).at(-1).textContent`),copy.cancelled);
      await ask(message);
    }
    await click('[data-assistant-confirm]');
    await until(()=>evaluate(`document.documentElement.dataset.contrast==='high' && !document.querySelector('[data-assistant-confirmation]') && !document.querySelector('[data-phone-prompt]').disabled`),'Yes changes contrast without typed confirmation');
    await until(()=>evaluate(`(()=>{const reply=Array.from(document.querySelectorAll('.phone-assistant-entry[data-role="assistant"] p')).at(-1),scroll=document.querySelector('.phone-app-scroll');return reply.getBoundingClientRect().bottom<=scroll.getBoundingClientRect().bottom+1;})()`),'complete result visible above composer');
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('.phone-assistant-entry[data-role="assistant"] p')).at(-1).textContent`),copy.confirmed);
    if(locale==='pl'){
      await screenshot('readability-high-contrast-320');
      await until(()=>evaluate(`document.activeElement?.matches('[data-phone-prompt]')`),'composer refocus');
      await send('Input.insertText',{text:message});await until(()=>evaluate(`!document.querySelector('.phone-composer button').disabled`),'repeat send ready');await click('.phone-composer button');
      await until(()=>evaluate(`Boolean(document.querySelector('[data-chat-setting="appearance"]'))`),'already high contrast setting link');
      assert.equal(await evaluate(`Boolean(document.querySelector('[data-assistant-confirmation]'))`),false);
    }
    console.log(`PASS: ${locale} first-turn question, exact Yes/No buttons, focus, receipt and applied contrast`);
  }
  assert.equal(modelRequests,9,'Only the expected local API requests should occur');
  assert.deepEqual(runtimeErrors,[]);
  console.log('PASS: PL No leaves settings unchanged; Yes applies directly; existing high contrast avoids duplicate proposals; no raw function prose or runtime errors');
} finally {
  for (const waiting of pending.values()) { clearTimeout(waiting.timer); waiting.reject(new Error("Browser closed")); }
  socket?.close(); const exited = new Promise(resolve => child.once("close", resolve));
  if (child.exitCode === null) child.kill(); await Promise.race([exited, delay(3000)]);
  if (path.dirname(profile) !== tempRoot || !path.basename(profile).startsWith("mobywatelai-readability-")) throw new Error("Unsafe test cleanup path");
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
