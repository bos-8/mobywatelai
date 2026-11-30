import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { getConversation, publicState } from "../src/server/assistant/store.ts";
import { runAssistantTurn } from "../src/server/assistant/service.ts";
import { executeTool } from "../src/server/assistant/tools.ts";
import { requiredToolForMessage } from "../src/server/assistant/tool-routing.ts";

const conversation = () => getConversation(randomUUID(), "A04", "pl", "summary-regression");
const request = message => ({ personaId: "A04", locale: "pl", requestId: randomUUID(), contextId: randomUUID(), preferences: {theme:"light",contrast:"normal"}, message });

test("citizen summary intent is selected across supported languages without taking over unrelated requests", () => {
  for (const message of ["Podsumuj mnie jako obywatela", "Obywatel Check", "Podsumuj mój profil", "Summarize my citizen profile", "Fasse mich als Bürger zusammen"]) assert.equal(requiredToolForMessage(message), "read_citizen_check", message);
  for (const message of ["Co potrafisz?", "Gdzie jest mój dowód?"]) assert.equal(requiredToolForMessage(message), undefined, message);
});

test("citizen check explicitly distinguishes expired documents and unknown status, and cleans legacy tool prose", () => {
  const senior=getConversation(randomUUID(),"A10","pl","summary-expired");
  const data=executeTool(senior,{name:"read_citizen_check",id:"senior-check",input:{}}).result;
  assert.equal(data.documentValidity.find(item=>item.kind==="driving").status,"expired");
  assert.equal(data.deadlines.find(item=>item.documentKind==="driving").status,"expired");
  const unknown=getConversation(randomUUID(),"A18","pl","summary-unknown");
  const unknownData=executeTool(unknown,{name:"read_citizen_check",id:"unknown-check",input:{}}).result;
  assert.equal(unknownData.reserved,null);
  assert.equal(unknownData.peselStatus,"unknown");
  senior.state.messages.push({id:randomUUID(),createdAt:Date.now(),role:"assistant",text:"read_citizen_check"});
  assert.equal(publicState(senior).messages.length,0);
});

test("citizen summary recovers a fragmented plain-text tool name through native tool use", async () => {
  const session = conversation(), events = [], sessions = [];
  let calls = 0;
  await runAssistantTurn(session, request("Podsumuj mnie jako obywatela"), new AbortController().signal, event => events.push(event), async (current, messages, signal, onText, control) => {
    calls++; sessions.push(current.id);
    if (calls === 1) { onText("read_"); onText("citizen_check"); return { tools:[],outputTokens:2 }; }
    if (calls === 2) {
      assert.equal(control.requiredTool, "read_citizen_check");
      return { tools:[{name:"read_citizen_check",id:"native-citizen-tool",input:{}}],outputTokens:1 };
    }
    assert.equal(control.requiredTool, undefined);
    const result = messages[0].content[0].toolResult;
    assert.equal(result.toolUseId, "native-citizen-tool");
    const data = JSON.parse(result.content[0].text);
    assert.equal(data.owner.name, "Michał Wójcik");
    assert.equal(data.reserved, false);
    onText("Michał, Twój "); onText("PESEL nie jest zastrzeżony.");
    return {tools:[],outputTokens:10};
  });
  assert.equal(calls, 3);
  assert.equal(new Set(sessions).size, 1);
  assert.equal(events.filter(event=>event.type==="delta").map(event=>event.text).join(""), "Michał, Twój PESEL nie jest zastrzeżony.");
  assert.equal(session.state.messages.some(message=>message.text.includes("read_citizen_check")), false);
  assert.equal(session.state.messages.filter(message=>message.role==="user").length, 1);
});

test("tool-shaped prose never prepares a change and is not streamed to the browser", async () => {
  const session=conversation(), events=[]; let calls=0;
  await runAssistantTurn(session, request("Co potrafisz?"), new AbortController().signal, event=>events.push(event), async (current,messages,signal,onText,control) => {
    calls++;
    assert.equal(control.requiredTool, undefined);
    onText(calls===1 ? '`prepare_preferences({"theme":"dark"})`' : "Mogę pomóc znaleźć usługę i sprawdzić Twoje dane.");
    return {tools:[],outputTokens:10};
  });
  assert.equal(calls, 2);
  assert.equal(session.pending, null);
  assert.equal(session.state.receipts.length, 0);
  assert.equal(session.preferences.theme, "light");
  assert.equal(events.filter(event=>event.type==="delta").some(event=>event.text.includes("prepare_preferences")), false);
});

test("repeated malformed model replies stop after one repair without leaking internal text", async () => {
  const session=conversation(), events=[]; let calls=0;
  await assert.rejects(runAssistantTurn(session, request("Podsumuj mnie jako obywatela"), new AbortController().signal, event=>events.push(event), async (current,messages,signal,onText) => {
    calls++; onText("read_citizen_check()"); return {tools:[],outputTokens:1};
  }), /invalid_assistant_response/);
  assert.equal(calls, 2);
  assert.equal(events.some(event=>event.type==="delta"), false);
  assert.equal(session.state.messages.filter(message=>message.role==="assistant").length, 0);
});

test("the grounded human answer continues streaming before the upstream response completes", async () => {
  const session=conversation(), events=[]; let calls=0;
  await runAssistantTurn(session, request("Podsumuj mnie jako obywatela"), new AbortController().signal, event=>events.push(event), async (current,messages,signal,onText,control) => {
    calls++;
    if (calls===1) {
      assert.equal(control.requiredTool,"read_citizen_check");
      return {tools:[{name:"read_citizen_check",id:"read-summary",input:{}}],outputTokens:1};
    }
    onText("Oto Twoje podsumowanie. ");
    assert.ok(events.some(event=>event.type==="delta" && event.text==="Oto Twoje podsumowanie. "));
    await Promise.resolve(); onText("PESEL nie jest zastrzeżony.");
    return {tools:[],outputTokens:10};
  });
  assert.equal(calls,2);
});
