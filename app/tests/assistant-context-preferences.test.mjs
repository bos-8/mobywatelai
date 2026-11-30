import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { getEmergencyCard } from "../src/schema/emergency-cards.ts";
import { getCitizenContext } from "../src/server/assistant/citizen-context.ts";
import { assistantPrompt } from "../src/server/assistant/prompt.ts";
import { getConversation, continueConversationInLanguage } from "../src/server/assistant/store.ts";
import { runAssistantTurn } from "../src/server/assistant/service.ts";
import { executeTool, confirmAction } from "../src/server/assistant/tools.ts";
import { detectMessageLanguage, explicitLanguageRequest, requestedTheme } from "../src/server/assistant/preference-proposals.ts";
import { needsSafetyNotice } from "../src/schema/assistant.ts";

const namespace = "assistant-context-test";
const setup = (personaId = "A04", locale = "pl") => { const owner = randomUUID(), contextId = randomUUID(); return { owner, contextId, current: getConversation(owner, personaId, locale, namespace, contextId) }; };
const input = (current, action, theme = "dark") => ({ personaId: current.personaId, locale: current.locale, requestId: randomUUID(), contextId: randomUUID(), preferences: { theme, contrast: "normal" }, ...action });
const noModel = async () => { throw Error("This proposal/support step must be immediate"); };
const run = (current, action, invoke = noModel, theme) => runAssistantTurn(current, input(current, action, theme), new AbortController().signal, () => {}, invoke);

test("supported-language hints require clear evidence and ignore short replies, quotes and translation requests", () => {
  for (const [text, locale] of [["Hello, can you help me with my document?", "en"], ["Hallo, ich möchte meinen Ausweis prüfen", "de"], ["Czy możesz mi pomóc w aplikacji?", "pl"]]) assert.equal(detectMessageLanguage(text), locale, text);
  for (const text of ["OK", "Tak", "Berlin", "PESEL", "PIT ZUS", 'Przetłumacz "How are you?"', "Translate this text", 'She said "hello, can you help me?"']) assert.equal(detectMessageLanguage(text), null, text);
  assert.equal(explicitLanguageRequest("Zmień język na niemiecki"), "de");
  assert.equal(explicitLanguageRequest("Please switch language to Polish"), "pl");
  assert.equal(explicitLanguageRequest("Nie zmieniaj języka na angielski"), null);
});

test("theme complaints propose the appropriate appearance and leave physical surroundings and emergencies alone", async () => {
  for (const [message, before, after] of [["Za ciemno", "dark", "light"], ["Aplikacja jest zbyt ciemna", "dark", "light"], ["Za jasno", "light", "dark"], ["The app is too dark", "dark", "light"], ["Die App ist zu hell", "light", "dark"]]) {
    assert.equal(requestedTheme(message), after);
    const { current } = setup();
    await run(current, { message }, noModel, before);
    assert.equal(current.pending.action.prompt, "theme"); assert.equal(current.preferences.theme, before);
    await run(current, { confirmation: { operationId: current.pending.action.id, accepted: true } }, noModel, before);
    assert.equal(current.preferences.theme, after);
  }
  for (const text of ["Jak zmienić motyw na ciemny?", "Za ciemno w pokoju", "The room is too bright", "Nie zmieniaj motywu, aplikacja jest za jasna", "Wypadek, za ciemno w aplikacji"]) assert.equal(requestedTheme(text), null, text);
});

test("language approval creates a same-owner continuation with preserved history and a fresh model session", async () => {
  const { owner, contextId, current } = setup();
  const originalTarget = getConversation(owner, "A04", "en", namespace, contextId);
  originalTarget.state.messages.push({ id: randomUUID(), role: "user", text: "Existing English conversation" });
  await run(current, { message: "Hello, can you help me with my document?" });
  assert.equal(current.pending.action.language, "en"); assert.equal(current.pending.action.promptCopy.yes, "Yes"); assert.equal(current.locale, "pl");
  const operationId = current.pending.action.id;
  await run(current, { confirmation: { operationId, accepted: true } });
  assert.equal(current.state.receipts.at(-1).language, "en");
  assert.throws(() => continueConversationInLanguage(randomUUID(), namespace, current), /invalid_language_transfer/);
  const target = continueConversationInLanguage(owner, namespace, current);
  assert.ok(target.contextId); assert.notEqual(target.contextId, contextId);
  assert.equal(target.conversation.locale, "en"); assert.equal(target.conversation.personaId, current.personaId);
  assert.notEqual(target.conversation.id, current.id);
  assert.deepEqual(target.conversation.state.messages, current.state.messages);
  assert.notEqual(target.conversation.state.messages, current.state.messages);
  assert.equal(originalTarget.state.messages[0].text, "Existing English conversation");
  assert.equal(target.conversation.pending, null); assert.equal(target.conversation.statusRead, false);
  assert.throws(() => confirmAction(target.conversation, operationId, true), /invalid_confirmation/);
  let invoked = false;
  await run(target.conversation, { message: "Please continue with my original question" }, async (conversation, messages, signal, onText) => {
    invoked = true;
    assert.ok(messages.some(message => message.content.some(block => block.text?.includes("Hello, can you help me"))));
    assert.equal(messages.some(message => message.content.some(block => block.toolUse || block.toolResult)), false);
    onText("We can continue."); return { tools: [], outputTokens: 4 };
  });
  assert.equal(invoked, true); assert.equal(target.conversation.seedMessages, undefined);
  assert.equal(continueConversationInLanguage(owner, namespace, current), null, "transfer is idempotent");
});

test("declining a detected language is respected until an explicit request, and never changes theme", async () => {
  const { current } = setup();
  await run(current, { message: "Hello, can you help me with my document?" });
  await run(current, { confirmation: { operationId: current.pending.action.id, accepted: false } });
  assert.equal(current.locale, "pl"); assert.equal(current.state.receipts.at(-1).language, undefined);
  let invoked = false;
  await run(current, { message: "Please can you help with this app?" }, async (conversation, messages, signal, onText) => { invoked = true; onText("I can help."); return { tools: [], outputTokens: 4 }; });
  assert.equal(invoked, true); assert.equal(current.pending, null);
  assert.ok(executeTool(current, { id: "ignored-refusal", name: "prepare_preferences", input: { language: "en" } }).result.error);
  await run(current, { message: "Zmień język na angielski" });
  assert.equal(current.pending.action.language, "en"); assert.equal(current.preferences.theme, "dark");
});

test("native model language proposals are allowlisted, isolated from style changes and use real native confirmations", async () => {
  const { current } = setup();
  for (const args of [{ language: "fr" }, { language: "en", theme: "dark" }, { language: "pl" }]) assert.ok(executeTool(current, { id: "invalid-language", name: "prepare_preferences", input: args }).result.error);
  const pending = executeTool(current, { id: "native-language", name: "prepare_preferences", input: { language: "de" } }).pending;
  assert.equal(pending.action.language, "de");
  await run(current, { confirmation: { operationId: pending.action.id, accepted: true } }, async (conversation, messages, signal, onText) => {
    assert.equal(messages[0].content[0].toolResult.toolUseId, "native-language");
    onText("Die Sprache kann jetzt gewechselt werden."); return { tools: [], outputTokens: 5 };
  });
  assert.equal(current.state.receipts.at(-1).language, "de");
});

test("each model prompt contains complete known data for its sender only, preserving unknown fields and no live GPS", () => {
  for (const person of DEMO_PERSONAS) {
    const context = getCitizenContext(person.id, "pl");
    assert.equal(context.sender.name, person.name); assert.equal(context.sender.id, person.id);
    assert.deepEqual(context.documents.map(document => document.kind), [...person.documents]);
    assert.deepEqual(context.healthCard, getEmergencyCard(person.id));
    assert.equal(context.location.currentPosition, null); assert.equal(context.location.profileCityIsCurrentPosition, false);
    const { current } = setup(person.id);
    const serialized = assistantPrompt(current).match(/<sender_context>(.*?)<\/sender_context>/s)[1];
    assert.deepEqual(JSON.parse(serialized), JSON.parse(JSON.stringify(context)));
  }
  assert.equal(getCitizenContext("A12", "pl").healthCard.medications, null);
  assert.deepEqual(getCitizenContext("A03", "pl").healthCard.medications, []);
  assert.equal(getCitizenContext("A16", "pl").healthSupport.note.author, "Joanna Zając");
  for (const id of [null, "unknown", "__proto__", "constructor"]) assert.equal(getCitizenContext(id, "pl"), null);
});

test("the dementia location question prioritises the saved loved one without inventing position or delaying urgent help", async () => {
  const { current } = setup("A12");
  await run(current, { message: "Gdzie jestem?" });
  const message = current.state.messages.at(-1);
  assert.match(message.text, /Pani Ireno/); assert.match(message.text, /Magdalena Krawczyk/);
  assert.match(message.text, /Nie znam.*lokalizacji/i); assert.doesNotMatch(message.text, /Opole|jeste[sś] bezpiecz|demencj/i);
  assert.equal(message.emergencyContact.phone, getEmergencyCard("A12").contact.phone);
  assert.equal(current.pending, null);
  await run(current, { message: "Nagle nie wiem gdzie jestem" });
  assert.match(current.state.messages.at(-1).text, /112/); assert.equal(needsSafetyNotice("Nagle nie wiem gdzie jestem"), true);
  let invoked = false;
  await run(current, { message: "Gdzie jestem w aplikacji?" }, async (conversation, messages, signal, onText) => { invoked = true; onText("To rozmowa z asystentem."); return { tools: [], outputTokens: 5 }; });
  assert.equal(invoked, true);
});
