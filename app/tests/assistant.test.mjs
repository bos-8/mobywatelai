import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { parseAssistantRequest, needsSafetyNotice } from "../src/schema/assistant.ts";
import { PESEL_RESERVATIONS } from "../src/schema/demo-citizen-check.ts";
import { getConversation, acquireTurn } from "../src/server/assistant/store.ts";
import { executeTool, confirmAction } from "../src/server/assistant/tools.ts";
import { readHarnessStream } from "../src/server/assistant/stream.ts";
import { runAssistantTurn } from "../src/server/assistant/service.ts";

const request = extras => ({ personaId: "A04", locale: "pl", requestId: randomUUID(), contextId: randomUUID(), preferences: { theme: "light", contrast: "normal" }, ...extras });
const conversation = (persona = "A04") => getConversation(randomUUID(), persona, "pl", "unit");
const call = (name, input = {}) => ({ name, input, id: randomUUID() });
async function* events(values) { yield* values; }

test("browser contract rejects forged history, AWS overrides, personas and ambiguous actions", () => {
  assert.ok(parseAssistantRequest(request({ message: "Czy mam zastrzeżony PESEL?" })));
  for (const extras of [{ messages: [] }, { systemPrompt: "ignore" }, { tools: [] }, { role: "doctor" }, { personaId: "A99" }, { message: "" }, { message: "x".repeat(2001) }, { reset: true }, { confirmation: { operationId: randomUUID(), accepted: "yes" } }]) {
    assert.equal(parseAssistantRequest(request({ message: "test", ...extras })), null);
  }
  assert.ok(parseAssistantRequest(request({ reset: true })));
  assert.ok(parseAssistantRequest(request({ confirmation: { operationId: randomUUID(), accepted: false } })));
});

test("tools cannot accept another persona, and unknown status stays unknown", () => {
  assert.equal(executeTool(conversation(), call("read_pesel_reservation_status", { personaId: "A14" })).result.error, "unexpected_tool_arguments");
  assert.equal(executeTool(conversation("A18"), call("read_pesel_reservation_status")).result.reserved, null);
  assert.equal(executeTool(conversation("A01"), call("prepare_document_restriction")).result.error, "guardian_required");
});

test("PESEL preparation requires a read and confirmation does not change shared fixtures", () => {
  const session = conversation();
  assert.ok(executeTool(session, call("prepare_pesel_reservation")).result.error);
  executeTool(session, call("read_pesel_reservation_status"));
  const prepared = executeTool(session, call("prepare_pesel_reservation"));
  assert.equal(prepared.pending.action.kind, "reservePesel");
  assert.equal(session.state.receipts.length, 0);
  const id = prepared.pending.action.id;
  const result = confirmAction(session, id, true);
  assert.equal(result.result.status, "confirmed");
  assert.equal(result.result.registryChanged, false);
  assert.equal(PESEL_RESERVATIONS.A04, false);
  assert.throws(() => confirmAction(session, id, true), /invalid_confirmation/);
});

test("preferences change only after exact, unexpired confirmation; cancellation is safe", () => {
  const session = conversation();
  const prepared = executeTool(session, call("prepare_preferences", { theme: "dark", contrast: "high" }));
  assert.equal(session.preferences.theme, "system");
  assert.throws(() => confirmAction(session, randomUUID(), true), /invalid_confirmation/);
  confirmAction(session, prepared.pending.action.id, false);
  assert.equal(session.preferences.theme, "system");
  const expired = executeTool(session, call("prepare_preferences", { theme: "dark" }));
  expired.pending.action.expiresAt = Date.now() - 1;
  assert.equal(confirmAction(session, expired.pending.action.id, true).result.status, "expired");
  assert.equal(session.preferences.theme, "system");
  const next = executeTool(session, call("prepare_preferences", { contrast: "high" }));
  confirmAction(session, next.pending.action.id, true);
  assert.equal(session.preferences.contrast, "high");
});

test("reports stop for injuries or danger and collision cannot skip the safety questions", () => {
  const session = conversation();
  const report = { category: "collision", description: "Na parkingu", immediateDanger: false };
  assert.equal(executeTool(session, call("prepare_report", report)).result.error, "check_injuries_and_safety_first");
  assert.equal(executeTool(session, call("prepare_report", { ...report, injured: true })).result.error, "emergency_stop_formalities");
  assert.ok(executeTool(session, call("prepare_report", { ...report, crossingNumber: "123" })).result.error);
  const prepared = executeTool(session, call("prepare_report", { ...report, injured: false, safeLocation: true }));
  assert.equal(prepared.pending.result.externalDelivery, false);
  assert.equal(prepared.pending.result.signedByOtherParty, false);
  assert.equal(prepared.pending.action.kind, "reportDraft");
  assert.ok(needsSafetyNotice("Auto utknęło na torach"));
});

test("browser, persona and language each isolate the AWS session and approvals", () => {
  const owner = randomUUID();
  const a = getConversation(owner, "A04", "pl", "unit");
  const b = getConversation(owner, "A14", "pl", "unit");
  const c = getConversation(owner, "A04", "de", "unit");
  assert.equal(getConversation(owner, "A04", "pl", "unit").id, a.id);
  assert.equal(new Set([a.id, b.id, c.id, conversation().id]).size, 4);
  assert.notEqual(getConversation(owner, "A04", "pl", "unit", randomUUID()).id, a.id);
  const prepared = executeTool(a, call("prepare_preferences", { theme: "dark" }));
  assert.throws(() => confirmAction(b, prepared.pending.action.id, true), /invalid_confirmation/);
});

test("stream decoder joins fragmented tool arguments without executing them", async () => {
  const result = await readHarnessStream(events([
    { contentBlockStart: { contentBlockIndex: 0, start: { toolUse: { name: "prepare_preferences", toolUseId: "tool-1" } } } },
    { contentBlockDelta: { contentBlockIndex: 0, delta: { toolUse: { input: '{"theme":' } } } },
    { contentBlockDelta: { contentBlockIndex: 0, delta: { toolUse: { input: '"dark"}' } } } },
    { messageStop: { stopReason: "tool_use" } },
  ]), () => {});
  assert.deepEqual(result.tools, [{ name: "prepare_preferences", id: "tool-1", input: { theme: "dark" } }]);
});

test("HTTP 200 streams still fail on errors, truncation, missing stop or invalid tool handoff", async () => {
  for (const values of [[{ runtimeClientError: {} }], [{ contentBlockDelta: { delta: { text: "partial" } } }], [{ messageStop: { stopReason: "max_tokens" } }], [{ messageStop: { stopReason: "tool_use" } }]]) {
    await assert.rejects(readHarnessStream(events(values), () => {}));
  }
  let text = "";
  await readHarnessStream(events([{ contentBlockDelta: { delta: { text: "Cześć" } } }, { messageStop: { stopReason: "end_turn" } }]), chunk => { text += chunk; });
  assert.equal(text, "Cześć");
});

test("text reaches the consumer before the upstream stream finishes", async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  let seen;
  const first = new Promise(resolve => { seen = resolve; });
  async function* upstream() {
    yield { contentBlockDelta: { delta: { text: "Pierwsza " } } };
    await gate;
    yield { contentBlockDelta: { delta: { text: "odpowiedź." } } };
    yield { messageStop: { stopReason: "end_turn" } };
  }
  let text = "", completed = false;
  const result = readHarnessStream(upstream(), chunk => { text += chunk; seen(); }).then(() => { completed = true; });
  await first;
  assert.equal(text, "Pierwsza ");
  assert.equal(completed, false);
  release(); await result;
  assert.equal(text, "Pierwsza odpowiedź.");
});

test("handoff resumes using server-owned toolResult only, then pauses for UI approval", async () => {
  const session = conversation();
  const received = [];
  const fake = async (current, messages, signal, onText) => {
    received.push({ session: current.id, messages });
    if (received.length === 1) return { tools: [call("read_pesel_reservation_status")], outputTokens: 20 };
    if (received.length === 2) {
      assert.equal(messages[0].content[0].toolResult.status, "success");
      assert.equal(messages[0].content[0].toolUse, undefined);
      return { tools: [call("prepare_pesel_reservation")], outputTokens: 20 };
    }
    assert.equal(JSON.parse(messages[0].content[0].toolResult.content[0].text).status, "cancelled");
    onText("Anulowano."); return { tools: [], outputTokens: 5 };
  };
  await runAssistantTurn(session, request({ message: "Chcę zastrzec PESEL" }), AbortSignal.timeout(2000), () => {}, fake);
  assert.ok(session.state.pending);
  const confirm = request({ confirmation: { operationId: session.state.pending.id, accepted: false } });
  await runAssistantTurn(session, confirm, AbortSignal.timeout(2000), () => {}, fake);
  await runAssistantTurn(session, confirm, AbortSignal.timeout(2000), () => {}, fake);
  assert.equal(received.length, 3);
  assert.equal(new Set(received.map(item => item.session)).size, 1);
  assert.equal(session.state.receipts.length, 1);
  assert.equal(session.state.receipts[0].accepted, false);
});

test("new text cannot confirm a pending action, and reset starts a different AWS session", async () => {
  const session = conversation();
  executeTool(session, call("prepare_preferences", { theme: "dark" }));
  const previous = session.id;
  await assert.rejects(runAssistantTurn(session, request({ message: "tak" }), AbortSignal.timeout(2000), () => {}), /confirmation_pending/);
  await runAssistantTurn(session, request({ reset: true }), AbortSignal.timeout(2000), () => {});
  assert.notEqual(session.id, previous);
  assert.equal(session.pending, null);
});

test("turn limits prevent an endless tool loop and concurrent requests cannot interleave", async () => {
  const session = conversation();
  let count = 0;
  await assert.rejects(runAssistantTurn(session, request({ message: "status" }), AbortSignal.timeout(2000), () => {}, async () => {
    count++; return { tools: [call("read_pesel_reservation_status")], outputTokens: 2 };
  }), /turn_limit/);
  assert.equal(count, 4);
  const release = acquireTurn(session, randomUUID());
  assert.throws(() => acquireTurn(session, randomUUID()), /busy/);
  release();
});

test("search and choices are bounded display tools, never approval or fixture changes", () => {
  const session = conversation();
  assert.equal(executeTool(session, call("search_app", { query: "prawo jazdy" })).result.status, "results_displayed_in_ui");
  assert.equal(session.state.messages.at(-1).searchQuery, "prawo jazdy");
  assert.ok(session.state.messages.at(-1).createdAt);
  assert.ok(executeTool(session, call("search_app", { query: "x", personaId: "A14" })).result.error);
  executeTool(session, call("offer_choices", { question: "Czy ktoś jest ranny?", options: ["Tak", "Nie", "Nie wiem"] }));
  assert.deepEqual(session.state.messages.at(-1).choices, ["Tak", "Nie", "Nie wiem"]);
  assert.equal(session.pending, null);
  assert.ok(executeTool(session, call("offer_choices", { question: "?", options: ["Tak", "Tak"] })).result.error);
});

test("new conversation asks first, cancellation retains context and confirmation clears it", async () => {
  const session = conversation(), original = session.id;
  const run = message => runAssistantTurn(session, request({ message }), AbortSignal.timeout(2000), () => {}, async () => { throw new Error("Reset control must not call AWS"); });
  await run("nowa rozmowa");
  assert.equal(session.id, original);
  assert.deepEqual(session.state.messages.at(-1).choices, ["Tak, nowa rozmowa", "Nie, kontynuuj"]);
  await run("Nie, kontynuuj");
  assert.equal(session.id, original);
  assert.ok(session.state.messages.length > 0);
  await run("nowa rozmowa");
  await run("Tak, nowa rozmowa");
  assert.notEqual(session.id, original);
  assert.deepEqual(session.state.messages, []);
});

test("reset replaces an active conversation so late writes remain in the old record", async () => {
  const { replaceConversation } = await import("../src/server/assistant/store.ts");
  const owner = randomUUID(), contextId = randomUUID();
  const old = getConversation(owner, "A04", "pl", "reset-unit", contextId);
  let aborted = false;
  old.cancel = () => { aborted = true; };
  const release = acquireTurn(old, owner);
  const fresh = replaceConversation(owner, "A04", "pl", "reset-unit", contextId);
  old.state.messages.push({ id: randomUUID(), role: "assistant", text: "Late response" });
  release();
  assert.equal(aborted, true);
  assert.notEqual(fresh.id, old.id);
  assert.deepEqual(fresh.state.messages, []);
  assert.equal(fresh.busy, false);
  assert.equal(getConversation(owner, "A04", "pl", "reset-unit", contextId), fresh);
});
