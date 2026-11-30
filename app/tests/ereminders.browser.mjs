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
const tempRoot = path.resolve(os.tmpdir()), profile = await mkdtemp(path.join(tempRoot, "mobywatelai-reminders-"));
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
  const {warsawClock}=await import('../src/schema/reminder-calendar.ts');
  const {DEMO_REFERENCE_DATE}=await import('../src/schema/demo-personas.ts');
  const fixedNow=Date.parse(DEMO_REFERENCE_DATE+'T12:00:00Z');
  // Freeze only the isolated test browser; application time remains real.
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const RealDate=Date,fixed=${fixedNow};class CalendarTestDate extends RealDate{constructor(...args){super(...(args.length?args:[fixed]));}static now(){return fixed;}}window.Date=CalendarTestDate;})()`});
  const today=warsawClock(fixedNow).day;
  async function go(url,selector='[data-affair-add]:not([disabled])'){
    await open(url,selector);
    await until(()=>evaluate(`location.pathname===${JSON.stringify(new URL(url,base).pathname)} && document.documentElement.lang===${JSON.stringify(url.split('/')[1])}`),'correct locale/route');
    await delay(120);
  }
  async function fill(selector,value){
    await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});const proto=el.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  }
  async function month(value){await fill('[data-calendar-month]',value);await until(()=>evaluate(`document.querySelector('[data-calendar-month]').value===${JSON.stringify(value)} && document.querySelector('[data-calendar-day]')?.dataset.calendarDay.startsWith(${JSON.stringify(value)})`),'month navigation');}
  async function fit(label){assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),true,`${label}: page overflow`);assert.equal(await evaluate(`Array.from(document.querySelectorAll('[data-phone-calendar], [data-reminder-editor], [data-ereminder-due]')).every(el=>el.scrollWidth<=el.clientWidth+1)`),true,`${label}: content overflow`);}
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:850,deviceScaleFactor:1,mobile:true});
  await go('/pl/calendar?persona=A04');
  await month('2026-12');
  assert.equal(await evaluate(`document.querySelector('[data-calendar-entry="business:zus"] time').dateTime`),'2026-12-21');
  await click('[data-calendar-day="2026-12-21"]');
  assert.equal(await evaluate(`document.querySelectorAll('[data-calendar-entry]').length`),2);
  await fit('320px monthly JDG calendar'); await screenshot('affairs-calendar-320');
  await evaluate(`document.querySelector('[data-calendar-day="2026-12-21"]').focus()`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await until(()=>evaluate(`document.activeElement.dataset.calendarDay==='2026-12-22'`),'keyboard day focus');
await click('[data-calendar-day="2026-12-21"]');
  await click('[data-reminder-configure="business:zus"]');
  await until(()=>evaluate(`document.activeElement?.matches('[data-reminder-lead]')`),'editor focus');
  await fill('[data-reminder-lead]','7');await fill('[data-reminder-time]','08:15');await click('[data-reminder-save]');
  await until(()=>evaluate(`document.querySelector('[data-active-reminders]').textContent.includes('1')`),'saved monthly reminder');
  assert.equal(await evaluate(`JSON.parse(localStorage.getItem('mobywatelai:ereminders:v1:A04')).rules['business:zus'].time`),'08:15');
  await click('[data-reminder-configure="business:zus"]');
  await until(()=>evaluate(`Boolean(document.querySelector('[data-reminder-disable]'))`),'disable control');
  await click('[data-reminder-disable]');
  await until(()=>evaluate(`document.querySelector('[data-active-reminders]').textContent.includes('0')`),'reminder disabled');
  await click('[data-reminder-configure="business:zus"]');
  await until(()=>evaluate(`Boolean(document.querySelector('[data-reminder-editor]'))`),'re-enable control');
  await fill('[data-reminder-lead]','7');await fill('[data-reminder-time]','08:15');await click('[data-reminder-save]');
  await go('/pl/calendar?persona=A04');
  assert.match(await evaluate(`document.querySelector('[data-active-reminders]').textContent`),/1/);
  await month('2026-12'); await click('[data-reminder-preview]');
  assert.equal(await evaluate(`Boolean(document.querySelector('[data-ereminder-preview]'))`),true);
  await go('/pl/calendar?persona=A16');
  assert.match(await evaluate(`document.querySelector('[data-active-reminders]').textContent`),/0/);
  assert.equal(await evaluate(`Boolean(document.querySelector('[data-calendar-entry="business:zus"]'))`),false);
  console.log('PASS: keyboard month grid, adjusted JDG deadlines, reminder configuration, persistence and profile isolation');
  await go('/pl/calendar?persona=A04');await click('[data-affair-add]');
  await until(()=>evaluate(`document.activeElement?.matches('[data-affair-name]')`),'custom affair focus');
  await fill('[data-affair-name]','Opłata za usługę');await fill('[data-affair-date]','');
  assert.equal(await evaluate(`Boolean(document.querySelector('[data-reminder-editor]'))`),true);
  await fill('[data-affair-date]',today);await fill('[data-affair-repeat]','monthly');await fill('[data-reminder-lead]','0');await fill('[data-reminder-time]','00:00');
  await fit('custom affair form'); await screenshot('affairs-reminder-form-320');
  await click('[data-reminder-save]');await until(()=>evaluate(`document.querySelector('[data-active-reminders]').textContent.includes('2')`),'custom affair saved');
  const ownId=await evaluate(`JSON.parse(localStorage.getItem('mobywatelai:ereminders:v1:A04')).custom[0].id`);
  await click('[data-phone-notifications]');
  await until(()=>evaluate(`Boolean(document.querySelector('[data-ereminder-due]'))`),'due in-app notification');
  assert.match(await evaluate(`document.querySelector('[data-ereminder-due]').textContent`),/Opłata za usługę/);
  await fit('due notification');await screenshot('affairs-notification-320');
  await click('[data-ereminder-open]');await until(()=>evaluate(`Boolean(document.querySelector('[data-phone-calendar]'))`),'notification to calendar');
  assert.equal(await evaluate(`document.querySelector('[data-calendar-day][aria-pressed="true"]').dataset.calendarDay`),today);
  await click('[data-phone-page-back]');await until(()=>evaluate(`Boolean(document.querySelector('[data-ereminder-due]'))`),'return to notifications');
  await click('[data-ereminder-dismiss]');await until(()=>evaluate(`!document.querySelector('[data-ereminder-due]')`),'read occurrence hidden');
  await go('/pl/notifications?persona=A04','[data-communications=notifications]');
  assert.equal(await evaluate(`Boolean(document.querySelector('[data-ereminder-due]'))`),false);
  assert.equal(await evaluate(`JSON.parse(localStorage.getItem('mobywatelai:ereminders:v1:A04')).rules[${JSON.stringify(ownId)}]!==undefined`),true);
  console.log('PASS: add custom recurring affair, safe empty date, due notification, deep entry/back, read persistence with series retained');
  await go('/pl/calendar?persona=A04');await click('[data-affair-add]');
  await fill('[data-affair-name]','Rozliczenie końca miesiąca');await fill('[data-affair-date]','2027-01-31');await fill('[data-affair-repeat]','monthly');await click('[data-reminder-save]');
  await until(()=>evaluate(`document.querySelector('[data-active-reminders]').textContent.includes('3')`),'month end affair saved');
  await month('2027-02');assert.equal(await evaluate(`Array.from(document.querySelectorAll('[data-calendar-entry]')).find(el=>el.textContent.includes('Rozliczenie końca miesiąca')).querySelector('time').dateTime`),'2027-02-28');
  await month('2027-03');assert.equal(await evaluate(`Array.from(document.querySelectorAll('[data-calendar-entry]')).find(el=>el.textContent.includes('Rozliczenie końca miesiąca')).querySelector('time').dateTime`),'2027-03-31');
  await go('/pl/calendar?persona=A16');await click('[data-calendar-nearest]');
  await until(()=>evaluate(`Boolean(document.querySelector('[data-calendar-document]'))`),'nearest document deadline');
  const rememberedMonth=await evaluate(`document.querySelector('[data-calendar-month]').value`);
  await click('[data-calendar-document]');await until(()=>evaluate(`Boolean(document.querySelector('[data-document-details]'))`),'calendar document opened');
  await click('[data-document-back]');await until(()=>evaluate(`Boolean(document.querySelector('[data-phone-calendar]'))`),'document back to calendar');
  assert.equal(await evaluate(`document.querySelector('[data-calendar-month]').value`),rememberedMonth);
  console.log('PASS: monthly 31st clamping and document-return month retained');
  for(const locale of ['pl','en','de'])for(const width of [320,390]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:true});
    await go(`/${locale}/calendar?persona=A04`);await month('2026-12');await fit(`${locale}/${width}`);
    assert.doesNotMatch(await evaluate(`document.querySelector('[data-phone-calendar]').textContent`),/MISSING_MESSAGE|home\.phone\.agenda\./);
  }
  await go('/pl/more/appearance?persona=A04','[data-setting-theme]:not([disabled])');
  await fill('[data-setting-theme]','dark');await fill('[data-setting-contrast]','high');
  await go('/pl/calendar?persona=A04');await month('2026-12');await fit('high contrast calendar');await screenshot('affairs-calendar-high-contrast');
  await evaluate(`void Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value:function(){throw new Error('Storage blocked')}})`);
  await click('[data-reminder-configure="business:pit"]');await until(()=>evaluate(`Boolean(document.querySelector('[data-reminder-editor]'))`),'storage-fallback editor');await click('[data-reminder-save]');
  await until(()=>evaluate(`Boolean(document.querySelector('.phone-agenda-storage-error'))`),'explicit session-only storage feedback');
  assert.match(await evaluate(`document.querySelector('[data-active-reminders]').textContent`),/4/);
  await fit('storage fallback');
  assert.equal(modelRequests,0);assert.deepEqual(runtimeErrors,[]);
  console.log('PASS: PL/EN/DE at 320/390px, high contrast, blocked storage fallback, zero runtime errors or model calls');
} finally {
  for (const waiting of pending.values()) { clearTimeout(waiting.timer); waiting.reject(new Error("Browser closed")); }
  socket?.close(); const exited = new Promise(resolve => child.once("close", resolve));
  if (child.exitCode === null) child.kill(); await Promise.race([exited, delay(3000)]);
  if (path.dirname(profile) !== tempRoot || !path.basename(profile).startsWith("mobywatelai-reminders-")) throw new Error("Unsafe test cleanup path");
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
