// Opt-in end-to-end smoke against a local app and its real paid Harness.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

assert.equal(process.env.RUN_LIVE_AI_TESTS, "1", "This test invokes the paid model; set RUN_LIVE_AI_TESTS=1 explicitly.");
const base = new URL(process.env.TEST_BASE_URL || "http://127.0.0.1:3015");
const loopback = ["localhost", "127.0.0.1"].includes(base.hostname);
const projectHosting = process.env.TEST_ALLOW_REMOTE === "1" && /^mobywatelai-web\.[a-z0-9]+\.eu-central-1\.cs\.amazonlightsail\.com$/.test(base.hostname) && base.protocol === "https:";
assert.ok((loopback && ["http:", "https:"].includes(base.protocol)) || projectHosting, "Only local app or explicitly selected project Lightsail service may be tested.");
const executable = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
assert.ok(executable, "An installed Edge browser is required.");
const tempRoot = path.resolve(os.tmpdir());
const profile = await mkdtemp(path.join(tempRoot, "mobywatelai-assistant-"));
const child = spawn(executable, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "--disable-sync", "about:blank"], { windowsHide: true, stdio: "ignore" });
let socket, launchError, nextId = 0;
const pending = new Map(), runtimeErrors = [];
child.on("error", error => { launchError = error; });
async function until(check, label, timeout = 120000) {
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
async function finished() {
  await until(async () => {
    const status = await evaluate("({busy:!!document.querySelector('.phone-assistant-thinking'),error:document.querySelector('.phone-assistant-error')?.textContent})");
    assert.ok(!status.error, status.error); return !status.busy;
  }, "model turn completion");
}
async function ask(text) {
  await until(() => evaluate("!document.querySelector('[data-phone-prompt]').disabled"), "enabled composer");
  await evaluate("document.querySelector('[data-phone-prompt]').focus()");
  await send("Input.insertText", { text });
  await until(() => evaluate(`document.querySelector('[data-phone-prompt]').value === ${JSON.stringify(text)}`), "input synchronization");
  if (await evaluate("document.querySelectorAll('.phone-assistant-message').length > 0")) assert.equal(await evaluate("Boolean(document.querySelector('[data-search-results]'))"), false);
  await click(".phone-composer button[type=submit]");
  await until(() => evaluate(`Boolean([...document.querySelectorAll('.phone-assistant-message[data-role=user]')].find(element=>element.textContent.includes(${JSON.stringify(text)})))`), "submitted message");
  await finished();
}
try {
  await until(async () => {
    try { const [port] = (await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n");
      const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const target = targets.find(item => item.type === "page"); if (!target) return false;
      socket = new WebSocket(target.webSocketDebuggerUrl); return true;
    } catch { return false; }
  }, "Edge startup", 15000);
  await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data), waiting = pending.get(message.id);
    if (waiting) { clearTimeout(waiting.timer); pending.delete(message.id); if (message.error) waiting.reject(new Error(message.error.message)); else waiting.resolve(message.result); }
    if (message.method === "Runtime.exceptionThrown") runtimeErrors.push(message.params.exceptionDetails.text);
  });
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  // Local DEV uses mkcert; certificate exceptions are confined to loopback tests.
  if (loopback && base.protocol === "https:") await send("Security.setIgnoreCertificateErrors", { ignore: true });
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send("Network.setCookie", { name: "mobywatelai_dev_theme", value: "light", url: base.origin, path: "/" });
  await send("Page.navigate", { url: new URL("/pl/ai?persona=A04", base).href });
  await until(() => evaluate("Boolean(document.querySelector('[data-phone-prompt]'))"), "assistant screen");
  await until(() => evaluate("Boolean(document.querySelector('.phone-status time')?.textContent.match(/^\\d{2}:\\d{2}$/))"), "hydrated application");
  await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
  if (process.env.STREAM_ONLY === "1") {
    await evaluate(`(() => {
      window.assistantStreamSamples = [];
      const log = document.querySelector('.phone-assistant-messages');
      window.assistantStreamObserver = new MutationObserver(() => {
        const paragraphs = document.querySelectorAll('.phone-assistant-message[data-role="assistant"] > p');
        const paragraph = paragraphs[paragraphs.length - 1];
        if (!paragraph || !document.querySelector('.phone-assistant-thinking')) return;
        const size = paragraph.textContent.length;
        if (size && size !== window.assistantStreamSamples.at(-1)?.size) window.assistantStreamSamples.push({size, at:performance.now()});
      });
      window.assistantStreamObserver.observe(log, {subtree:true,childList:true,characterData:true});
    })()`);
    await ask("Opisz w 12 krótkich zdaniach, jak bezpiecznie korzystać z aplikacji i chronić swoje dane. Nie wykonuj żadnych operacji.");
    const samples = await evaluate("window.assistantStreamObserver.disconnect(); window.assistantStreamSamples");
    assert.ok(samples.length >= 2, `Expected progressive text before completion; observed ${samples.length} updates.`);
    assert.ok(samples.at(-1).size > samples[0].size);
    assert.ok(samples.at(-1).at > samples[0].at);
    assert.equal(await evaluate("Boolean(document.querySelector('p[data-streaming=true]'))"), false);
    assert.deepEqual(runtimeErrors, []);
    console.log(`PASS: real streamed text painted ${samples.length} times while busy, over ${Math.round(samples.at(-1).at-samples[0].at)} ms. OAuth remains server-only.`);
  } else if (process.env.RESET_ONLY === "1") {
    await until(()=>evaluate("document.activeElement?.matches('[data-phone-prompt]')"), "automatic input focus");
    assert.equal(await evaluate("document.querySelectorAll('.phone-composer-bar > svg').length"), 0);
    const reachable = await evaluate(`(() => { const scroll=document.querySelector('.phone-app-scroll');const spacer=document.createElement('div');spacer.style.height='2000px';scroll.append(spacer);scroll.scrollTop=scroll.scrollHeight;const rect=document.querySelector('.phone-assistant-reset').getBoundingClientRect();const result=scroll.scrollTop>100 && rect.top>=0 && rect.bottom<=innerHeight && rect.width>=44;spacer.remove();return result;})()`);
    assert.equal(reachable, true, "reset remains reachable after scrolling a long conversation");
    assert.equal(await evaluate("Boolean(document.querySelector('.phone-app-header .phone-assistant-reset'))"), true);
    assert.equal(await evaluate("Boolean(document.querySelector('.phone-composer .phone-assistant-reset'))"), false);
    await ask("nowa rozmowa");
    assert.equal(await evaluate("document.querySelectorAll('.phone-assistant-choices button').length"), 2);
    await click(".phone-assistant-choices button:last-child"); await finished();
    assert.ok(await evaluate("document.querySelectorAll('.phone-assistant-message').length > 0"));
    await ask("nowa rozmowa");
    await click(".phone-assistant-choices button:first-child"); await finished();
    await until(()=>evaluate("document.querySelectorAll('.phone-assistant-message').length === 0"), "confirmed reset");
    await evaluate(`window.__originalFetch = window.fetch; window.fetch = (url, options) => {
      if (String(url) === '/api/assistant' && options?.body && JSON.parse(options.body).message === 'hold-reset') {
        return Promise.resolve(new Response(new ReadableStream({start(controller){options.signal.addEventListener('abort',()=>controller.error(new DOMException('Aborted','AbortError')), {once:true});}}), {headers:{'Content-Type':'application/x-ndjson'}}));
      }
      return window.__originalFetch(url, options);
    }`);
    await evaluate("document.querySelector('[data-phone-prompt]').focus()");
    await send("Input.insertText", {text:"hold-reset"});
    await click(".phone-composer button[type=submit]");
    await until(()=>evaluate("Boolean(document.querySelector('.phone-assistant-thinking'))"), "pending response");
    assert.equal(await evaluate("document.querySelector('.phone-assistant-reset').disabled"), false);
    await click(".phone-assistant-reset");
    await until(()=>evaluate("!document.querySelector('.phone-assistant-thinking') && document.querySelectorAll('.phone-assistant-message').length === 0"), "reset interrupts pending stream");
    assert.deepEqual(runtimeErrors, []);
    await until(()=>evaluate("document.activeElement?.matches('[data-phone-prompt]')"), "focus after reset");
    console.log("PASS: persistent reset after scrolling, no leading input icon, automatic focus, confirmation and reset while busy. No model invocation.");
  } else {
  await ask("Czy mam zastrzeżony PESEL?");
  console.log("PASS: A04 PESEL read.");
  assert.match(await evaluate("document.querySelector('[data-assistant-answer]').textContent"), /niezastrzeż|nie jest zastrzeż|nie masz zastrzeż/i);
  await ask("Tak, przygotuj zastrzeżenie PESEL.");
  await until(() => evaluate("Boolean(document.querySelector('[data-assistant-confirmation]'))"), "PESEL confirmation");
  assert.match(await evaluate("document.querySelector('[data-assistant-confirmation]').textContent"), /PESEL/);
  await click("[data-assistant-cancel]"); await finished();
  console.log("PASS: PESEL approval cancelled.");
  assert.equal(await evaluate("Boolean(document.querySelector('[data-assistant-confirmation]'))"), false);
  await click(".phone-assistant-reset"); await finished();
  await until(() => evaluate("document.querySelectorAll('.phone-assistant-message').length===0"), "conversation reset");
  assert.equal(await evaluate("document.documentElement.dataset.theme"), "light");
  await ask("Zmień motyw na ciemny.");
  await until(() => evaluate("Boolean(document.querySelector('[data-assistant-confirmation]'))"), "theme confirmation");
  assert.equal(await evaluate("document.documentElement.dataset.theme"), "light");
  await click("[data-assistant-confirm]"); await finished();
  console.log("PASS: theme approval confirmed.");
  await until(() => evaluate("document.documentElement.dataset.theme==='dark'"), "confirmed real theme change");
  assert.equal(await evaluate("document.querySelector('[data-phone-assistant]').scrollWidth > document.querySelector('[data-phone-assistant]').clientWidth"), false);
  await send("Page.navigate", { url: new URL("/pl/ai?persona=A14", base).href });
  await until(() => evaluate("document.querySelector('[data-phone-app]')?.dataset.phonePersona==='A14' && !!document.querySelector('[data-phone-prompt]')"), "second persona");
  assert.equal(await evaluate("document.querySelectorAll('.phone-assistant-message').length"), 0);
  await ask("Czy mam zastrzeżony PESEL?");
  assert.match(await evaluate("document.querySelector('[data-assistant-answer]').textContent"), /zastrzeżon/i);
  assert.equal(await evaluate("Boolean(document.querySelector('[data-assistant-confirmation]'))"), false);
  assert.ok(await evaluate("document.querySelectorAll('.phone-assistant-meta time').length >= 2"));
  await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 740, deviceScaleFactor: 1, mobile: true });
  assert.equal(await evaluate("document.querySelector('[data-phone-assistant]').scrollWidth > document.querySelector('[data-phone-assistant]').clientWidth"), false);
  await ask("Auto stoi na torach, wszyscy są już poza przejazdem.");
  await until(()=>evaluate("Boolean(document.querySelector('[data-assistant-safety]'))"), "safety notice");
  await evaluate("document.querySelector('[data-phone-prompt]').focus()");
  await send("Input.insertText", {text:"Mam numer"});
  await until(()=>evaluate("document.querySelector('[data-assistant-safety]').dataset.compact==='true'"), "collapsed safety while typing");
  assert.equal(await evaluate("document.querySelector('[data-assistant-safety] a').getAttribute('href')"), "tel:112");
  await click(".phone-safety-toggle");
  await until(()=>evaluate("document.querySelector('[data-assistant-safety]').dataset.compact==='false'"), "manual safety expansion");
  console.log("PASS: safety compacts during typing, 112 remains, manual expansion works at 320px.");
  assert.deepEqual(runtimeErrors, []);
  }
  const screenshot = path.join(tempRoot, `mobywatelai-assistant-${Date.now()}.png`);
  await writeFile(screenshot, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
  console.log("PASS: requested assistant browser checks completed without runtime errors.");
  console.log(`Screenshot: ${screenshot}`);
} finally {
  for (const waiting of pending.values()) { clearTimeout(waiting.timer); waiting.reject(new Error("Browser closed")); }
  socket?.close(); const exited = new Promise(resolve => child.once("close", resolve));
  if (child.exitCode === null) child.kill(); await Promise.race([exited, delay(3000)]);
  if (path.dirname(profile) !== tempRoot || !path.basename(profile).startsWith("mobywatelai-assistant-")) throw new Error("Unsafe test cleanup path");
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
