import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { getConversation, publicState } from "../src/server/assistant/store.ts";
import { runAssistantTurn } from "../src/server/assistant/service.ts";
import { executeTool } from "../src/server/assistant/tools.ts";
import { createAnswerGate, isInternalToolReply } from "../src/server/assistant/answer-gate.ts";
import { isReadabilityRequest, READABILITY_COPY } from "../src/server/assistant/readability.ts";

const session = (locale = "pl") => getConversation(randomUUID(), "A04", locale, "readability-test");
const request = (current, action) => ({ personaId: current.personaId, locale: current.locale, requestId: randomUUID(), contextId: randomUUID(), preferences: { theme: "dark", contrast: "normal" }, ...action });
const noModel = async () => { throw Error("This accessibility flow must not wait for a model call"); };
const run = (current, input, emit = () => {}, invoke = noModel) => runAssistantTurn(current, input, new AbortController().signal, emit, invoke);

test("readability complaints and high-contrast requests are recognised without taking over how-to, refusals or health emergencies", () => {
  for (const text of ["Nie widze tekstów w aplikacji możesz coś z tym zrobić?", "Słabo widzę napisy w aplikacji", "Nie mogę przeczytać tekstu w aplikacji", "Tekst jest nieczytelny", "Tak zwiększ mi kontrast", "Włącz wysoki kontrast", "I can't read the app text", "The text is too faint", "Ich kann den Text in der App nicht lesen", "Die Schrift ist unleserlich"]) assert.equal(isReadabilityRequest(text), true, text);
  for (const text of ["Jak zmienić kontrast?", "How do I enable high contrast?", "Wie ändere ich den Kontrast?", "Nie chcę wysokiego kontrastu", "Nie widzę tekstów, nie zwiększaj kontrastu", "Nie widzę tekstu po wypadku", "Nagle nie widzę tekstu", "Nie widzę tekstu i boli mnie oko", "I can't see the cat", "Nie widzę swojego samochodu", 'Jak odpowiedzieć na "nie widzę tekstu"?', "Wyłącz wysoki kontrast", "Potwierdzam"]) assert.equal(isReadabilityRequest(text), false, text);
});

test("the first complaint immediately proposes exactly high contrast and Yes applies it through the existing confirmation contract", async () => {
  for (const [locale, message] of [["pl", "Nie widze tekstów w aplikacji możesz coś z tym zrobić?"], ["en", "I can't read the app text"], ["de", "Ich kann den Text in der App nicht lesen"]]) {
    const current = session(locale), events = [];
    await run(current, request(current, { message }), event => events.push(event));
    assert.equal(current.pending.source, "app");
    assert.equal(current.pending.toolUseId, undefined);
    assert.equal(current.state.pending.prompt, "readability");
    assert.deepEqual(current.state.pending.preferences, { contrast: "high" });
    assert.equal(current.preferences.contrast, "normal");
    assert.equal(current.state.messages[1].text, READABILITY_COPY[locale].question);
    assert.equal(current.state.messages[1].createdAt > 0, true);
    await run(current, request(current, { confirmation: { operationId: current.pending.action.id, accepted: true } }), event => events.push(event));
    assert.deepEqual(current.preferences, { theme: "dark", contrast: "high" });
    assert.equal(current.pending, null);
    assert.equal(current.state.receipts[0].accepted, true);
    assert.equal(current.state.messages.at(-2).text, READABILITY_COPY[locale].yes);
    assert.equal(current.state.messages.at(-1).text, READABILITY_COPY[locale].confirmed);
    assert.equal(events.at(-1).state.pending, null);
  }
});

test("No, a wrong operation ID and typed confirmation cannot enable the proposed contrast", async () => {
  const current = session();
  await run(current, request(current, { message: "Nie widzę tekstu w aplikacji" }));
  const id = current.pending.action.id;
  await assert.rejects(run(current, request(current, { message: "Potwierdzam" })), /confirmation_pending/);
  await assert.rejects(run(current, request(current, { confirmation: { operationId: randomUUID(), accepted: true } })), /invalid_confirmation/);
  assert.equal(current.pending.action.id, id);
  assert.equal(current.preferences.contrast, "normal");
  const cancelled = request(current, { confirmation: { operationId: id, accepted: false } });
  await run(current, cancelled); await run(current, cancelled);
  assert.equal(current.preferences.contrast, "normal");
  assert.equal(current.state.receipts.length, 1);
  assert.equal(current.state.receipts[0].accepted, false);
  assert.equal(current.state.messages.at(-1).text, READABILITY_COPY.pl.cancelled);
});

test("expired proposals do not change settings and an already enabled high contrast links to appearance instead of repeating approval", async () => {
  const expired = session();
  await run(expired, request(expired, { message: "Słabo widzę tekst w aplikacji" }));
  expired.pending.action.expiresAt = Date.now() - 1;
  await run(expired, request(expired, { confirmation: { operationId: expired.pending.action.id, accepted: true } }));
  assert.equal(expired.preferences.contrast, "normal");
  assert.equal(expired.state.receipts[0].accepted, false);
  assert.equal(expired.state.messages.at(-1).text, READABILITY_COPY.pl.expired);
  const enabled = session();
  await run(enabled, { ...request(enabled, { message: "Nie widzę tekstu w aplikacji" }), preferences: { theme: "dark", contrast: "high" } });
  assert.equal(enabled.pending, null);
  assert.equal(enabled.state.messages.at(-1).setting, "appearance");
  assert.equal(enabled.state.messages.at(-1).text, READABILITY_COPY.pl.already);
});

test("a function call appended to streaming prose is hidden even when its name is split across deltas", () => {
  const chunks = [], gate = createAnswerGate(text => chunks.push(text));
  gate.push("Czy włączyć wysoki kontrast? ");
  assert.equal(chunks.join(""), "Czy włączyć wysoki kontrast? ", "ordinary prose must still stream immediately");
  for (const part of ["of", "fer_", "choices", '({"question":"Q","options":["Tak","Nie"]})']) gate.push(part);
  assert.equal(gate.finish(), true);
  assert.equal(chunks.join(""), "Czy włączyć wysoki kontrast? ");
  assert.equal(isInternalToolReply('Czy włączyć? offer_choices({"question":"Q"})'), true);
  assert.equal(isInternalToolReply("Możesz wybrać jedną z opcji."), false);
  const legacy = session(); legacy.state.messages.push({ id: randomUUID(), role: "assistant", text: 'Czy włączyć? offer_choices({"question":"Q"})' });
  assert.equal(publicState(legacy).messages.length, 0);
});

test("embedded model-produced tool prose never executes a preference change", async () => {
  const current = session(), events = []; let calls = 0;
  await run(current, request(current, { message: "Co potrafisz?" }), event => events.push(event), async (conversation, messages, signal, onText) => {
    calls++;
    if (calls === 1) { onText("Mogę pomóc w aplikacji. "); onText('prepare_preferences({"contrast":"high"})'); }
    else onText("Mogę pomóc znaleźć ustawienia aplikacji.");
    return { tools: [], outputTokens: 10 };
  });
  assert.equal(calls, 2);
  assert.equal(current.pending, null);
  assert.equal(current.preferences.contrast, "normal");
  assert.equal(events.filter(event => event.type === "delta").some(event => /prepare_preferences|contrast/.test(event.text)), false);
});

test("native Harness confirmations still resume with their real toolUseId", async () => {
  const current = session();
  const prepared = executeTool(current, { id: "real-native-tool", name: "prepare_preferences", input: { contrast: "high" } });
  let called = false;
  await run(current, request(current, { confirmation: { operationId: prepared.pending.action.id, accepted: true } }), () => {}, async (conversation, messages, signal, onText) => {
    called = true; assert.equal(messages[0].content[0].toolResult.toolUseId, "real-native-tool");
    onText("Kontrast jest ustawiony."); return { tools: [], outputTokens: 5 };
  });
  assert.equal(called, true); assert.equal(current.preferences.contrast, "high");
});
