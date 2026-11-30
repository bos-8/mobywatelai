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
const tempRoot = path.resolve(os.tmpdir()), profile = await mkdtemp(path.join(tempRoot, "mobywatelai-app-context-"));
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
  assert.ok(!result.exceptionDetails, JSON.stringify(result.exceptionDetails)); return result.result.value;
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

  const {createPersonQr,createQrFallback}=await import('../src/schema/qr.ts');
  const {prepareAssistantReminder}=await import('../src/schema/assistant-reminders.ts');
  const captured=[],threads=new Map();let interceptionError;
  socket.addEventListener('message',async event=>{
    const eventValue=JSON.parse(event.data);if(eventValue.method!=='Fetch.requestPaused')return;
    const {requestId,request}=eventValue.params;
    try{
      if(request.method!=='POST'){await send('Fetch.continueRequest',{requestId});return;}
      const body=JSON.parse(request.postData);captured.push(body);
      const key=body.contextId+':'+body.personaId+':'+body.locale;
      const state=threads.get(key)??{messages:[],receipts:[],pending:null,failed:false};
      const message=(role,text,extra={})=>({id:crypto.randomUUID(),role,text,createdAt:Date.now(),...extra});
      if(body.confirmation){
        assert.equal(body.confirmation.operationId,state.pending.id);
        const action=state.pending;state.pending=null;
        state.messages.push(message('user',body.confirmation.accepted?'Potwierdzam':'Anuluję'),message('assistant','Potwierdzenie przekazane do kalendarza.'));
        state.receipts.push({id:action.id,kind:action.kind,accepted:body.confirmation.accepted,...(body.confirmation.accepted?{reminder:action.reminder}:{})});
      }else if(body.message){
        state.messages.push(message('user',body.message));
        if(body.message==='Przypominaj mi o ZUS'){
          const id=crypto.randomUUID(),draft=prepareAssistantReminder(body.personaId,{entryId:'business:zus',daysBefore:0,time:'09:00'},body.appContext.reminders,id);
          assert.ok(draft);state.pending={id,kind:'reminder',summary:'ZUS · co miesiąc · 09:00 · Europe/Warsaw',reminder:draft,expiresAt:Date.now()+300000};
        }else{
          const navigation=body.message.includes('kompletna')?{path:'/documents/medical',label:'Sprawdź brakujące dane karty',focus:'healthCompletion'}:body.appContext.path!==undefined?{path:body.appContext.path,label:'Wróć do omawianego ekranu'}:undefined;
          state.messages.push(message('assistant','Odczytano kontekst wybranej osoby i omawianego ekranu.',navigation?{navigation}:{}));
        }
      }else if(body.reset){state.messages=[];state.receipts=[];state.pending=null;}
      threads.set(key,state);
      await send('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/x-ndjson'},{name:'Cache-Control',value:'no-store'}],body:Buffer.from(JSON.stringify({type:'state',state})+'\n').toString('base64')});
    }catch(error){interceptionError=error;await send('Fetch.failRequest',{requestId,errorReason:'Failed'});}
  });
  await send('Fetch.enable',{patterns:[{urlPattern:base.origin+'/api/assistant',requestStage:'Request'}]});
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:850,deviceScaleFactor:1,mobile:true});
  async function go(url,selector){await open(url,selector);await until(()=>evaluate('location.pathname==='+JSON.stringify(new URL(url,base).pathname)),'route');await delay(100);}
  async function ai(){await click('[data-phone-tab="ai"]');await until(()=>evaluate('location.pathname.endsWith("/ai") && document.activeElement?.matches("[data-phone-prompt]")'),'AI focus');}
  async function ask(text){const before=captured.length;await until(()=>evaluate('!document.querySelector("[data-phone-prompt]").disabled'),'composer ready');await evaluate('document.querySelector("[data-phone-prompt]").focus()');await send('Input.insertText',{text});await until(()=>evaluate('!document.querySelector("[data-phone-send]").disabled'),'send ready');await click('[data-phone-send]');await until(()=>captured.length>before,'request captured');await until(()=>evaluate('document.querySelector("[data-assistant-answer]").getAttribute("aria-busy")==="false"'),'response complete');if(interceptionError)throw interceptionError;return captured.at(-1);}
  const theme=async(value)=>evaluate('(()=>{const input=document.querySelector("[data-setting-theme]");input.value='+JSON.stringify(value)+';input.dispatchEvent(new Event("change",{bubbles:true}));})()');
  await go('/pl/more/appearance?persona=A04','[data-setting-theme]:not([disabled])');await theme('dark');
  await go('/pl/documents/driving?persona=A04','[data-document-details]');await ai();
  let body=await ask('Kiedy to wygasa?');assert.equal(body.appContext.path,'/documents/driving');assert.equal(body.personaId,'A04');
  assert.equal(await evaluate('Boolean(document.querySelector("[data-phone-send] svg.bi-send-fill"))'),true);
  assert.equal(await evaluate('(()=>{const r=document.querySelector("[data-phone-send]").getBoundingClientRect();return r.width>=44&&r.height>=44;})()'),true);
  assert.equal(await evaluate('Boolean(document.querySelector("[data-bielki-engraving] pattern"))'),true);
  assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),true);
  await screenshot('assistant-engraved-eagle-dark-320');
  await click('[data-chat-context-path="/documents/driving"]');await until(()=>evaluate('location.pathname==="/pl/documents/driving"'),'return to source document');
  await go('/pl/inbox/welcome?persona=A04','[data-communication-detail="welcome"]');await ai();body=await ask('Co oznacza to pismo?');assert.equal(body.appContext.path,'/inbox/welcome');
  await click('[data-chat-context-path="/inbox/welcome"]');await until(()=>evaluate('Boolean(document.querySelector("[data-communication-detail=welcome]"))'),'return to selected mail');
  await go('/pl/more/language?persona=A04','[data-setting-communication]:not([disabled])');
  await evaluate('(()=>{const select=document.querySelector("[data-setting-communication]");select.value="simple";select.dispatchEvent(new Event("change",{bubbles:true}));})()');
  await ai();body=await ask('Sprawdz kontekst');assert.equal(body.appContext.communicationStyle,'simple');assert.equal(body.appContext.path,'/more/language');assert.equal(typeof body.appContext.device.online,'boolean');
  await go('/pl/ai?persona=A16','[data-phone-prompt]');body=await ask('Sprawdz kontekst');assert.equal(body.appContext.communicationStyle,'standard');
  await go('/pl/documents/medical?persona=A04','[data-health-incomplete]');await ai();body=await ask('Czy moja karta ratunkowa jest kompletna?');assert.equal(body.appContext.path,'/documents/medical');
  await click('[data-chat-context-path="/documents/medical"]');await until(()=>evaluate('document.activeElement?.matches("[data-health-incomplete]")'),'focus actual missing fields');
  await go('/pl/calendar?persona=A04','[data-phone-calendar]');await ai();
  await ask('Przypominaj mi o ZUS');await until(()=>evaluate('Boolean(document.querySelector("[data-assistant-confirmation]"))'),'reminder preview');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("mobywatelai:ereminders:v1:A04")||"{\\"rules\\":{}}").rules["business:zus"]===undefined'),true);
  await click('[data-assistant-confirm]');await until(()=>evaluate('Boolean(document.querySelector("[data-chat-reminder-result=saved]"))'),'local reminder applied');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("mobywatelai:ereminders:v1:A04")).rules["business:zus"].time'),'09:00');
  await click('[data-chat-calendar]');await until(()=>evaluate('location.pathname==="/pl/calendar"'),'calendar receipt link');
  await send('Page.reload');await until(()=>evaluate('Boolean(document.querySelector("[data-phone-calendar]"))'),'calendar reload');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("mobywatelai:ereminders:v1:A04")).rules["business:zus"].time'),'09:00');
  await go('/pl/qr/manual?persona=A04','[data-qr-digit="0"]');
  const qr=createPersonQr('emergency','A12'),digits=createQrFallback(qr);
  await evaluate(`document.querySelector('[data-qr-digit="0"]').focus()`);await send('Input.insertText',{text:digits});await click('[data-qr-manual-submit]');
  await until(()=>evaluate('Boolean(document.querySelector("[data-qr-result=publicContact]"))'),'actual public QR result');await ai();body=await ask('Kogo powiadomić?');assert.equal(body.appContext.scannedQr,qr);assert.equal(body.personaId,'A04');
  await go('/pl/more/appearance?persona=A04','[data-setting-theme]:not([disabled])');await theme('light');await ai();await ask('Sprawdz kontekst');await screenshot('assistant-engraved-eagle-light-320');
  assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),true);
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});await screenshot('assistant-engraved-eagle-desktop');
  assert.deepEqual(runtimeErrors,[]);assert.equal(modelRequests,captured.length);if(interceptionError)throw interceptionError;
  console.log('PASS: document/mail origin, per-person response style, missing-field focus, approved reminder save/reload, QR context, 44px paper-plane send and responsive engraving');
  console.log('Browser API replies are mocked; server ownership, native-tool handoff and QR permissions are covered by unit tests. No AWS model calls.');
} finally {
  for (const waiting of pending.values()) { clearTimeout(waiting.timer); waiting.reject(new Error("Browser closed")); }
  socket?.close(); const exited = new Promise(resolve => child.once("close", resolve));
  if (child.exitCode === null) child.kill(); await Promise.race([exited, delay(3000)]);
  if (path.dirname(profile) !== tempRoot || !path.basename(profile).startsWith("mobywatelai-app-context-")) throw new Error("Unsafe test cleanup path");
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
