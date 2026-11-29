import "server-only";
import { randomUUID } from "node:crypto";
import type { HarnessMessage, HarnessContentBlock } from "@aws-sdk/client-bedrock-agentcore";
import type { AssistantEvent, AssistantRequest } from "../../schema/assistant.ts";
import { invokeHarness } from "./harness.ts";
import { executeTool, confirmAction } from "./tools.ts";
import { AssistantError, publicState, resetConversation, type Conversation } from "./store.ts";

type Emit = (event: AssistantEvent) => void;
function toolResult(id: string, result: Record<string, unknown>): HarnessContentBlock {
  return { toolResult: { toolUseId: id, content: [{ text: JSON.stringify(result) }], status: result.error ? "error" : "success" } };
}
export async function runAssistantTurn(conversation: Conversation, input: AssistantRequest, signal: AbortSignal, emit: Emit, invoke = invokeHarness) {
  if (input.reset) { resetConversation(conversation); emit({ type: "state", state: publicState(conversation) }); return; }
  if (conversation.requests.has(input.requestId)) { emit({ type: "state", state: publicState(conversation) }); return; }
  const command = input.message?.trim().toLocaleLowerCase().replace(/[.!?]+$/u, "") ?? "";
  const resetIntent = /^(nowa rozmowa|nowy czat|zacznij od nowa|rozpocznij nową rozmowę|new conversation|new chat|neues gespräch|neuer chat)$/iu.test(command);
  if (resetIntent) {
    conversation.requests.add(input.requestId);
    conversation.state.resetRequested = true;
    const copy = {pl:{question:"Czy na pewno rozpocząć nową rozmowę? Bieżąca rozmowa zostanie wyczyszczona.",options:["Tak, nowa rozmowa","Nie, kontynuuj"]},en:{question:"Start a new conversation? This conversation will be cleared.",options:["Yes, new conversation","No, continue"]},de:{question:"Neues Gespräch beginnen? Dieses Gespräch wird gelöscht.",options:["Ja, neues Gespräch","Nein, fortfahren"]}}[input.locale];
    conversation.state.messages.push({id:randomUUID(),createdAt:Date.now(),role:"user",text:input.message!}, {id:randomUUID(),createdAt:Date.now(),role:"assistant",text:copy.question,choices:copy.options});
    emit({type:"state",state:publicState(conversation)}); return;
  }
  if (conversation.state.resetRequested && input.message) {
    if (/^(tak(, nowa rozmowa)?|yes(, new conversation)?|ja(, neues gespräch)?)$/iu.test(command)) {
      resetConversation(conversation); emit({type:"state",state:publicState(conversation)}); return;
    }
    conversation.state.resetRequested = false;
    if (/^(nie(, kontynuuj)?|no(, continue)?|nein(, fortfahren)?)$/iu.test(command)) {
      conversation.requests.add(input.requestId);
      conversation.state.messages.push({id:randomUUID(),createdAt:Date.now(),role:"user",text:input.message}, {id:randomUUID(),createdAt:Date.now(),role:"assistant",text:({pl:"Kontynuujemy tę rozmowę.",en:"Continuing this conversation.",de:"Wir setzen dieses Gespräch fort."})[input.locale]});
      emit({type:"state",state:publicState(conversation)}); return;
    }
  }

  if (conversation.state.failed) throw new AssistantError("restart_required", 409);
  if (conversation.state.messages.length >= 60) throw new AssistantError("conversation_limit", 409);
  if (input.message && conversation.pending) throw new AssistantError("confirmation_pending", 409);
  conversation.preferences = input.preferences;
  let messages: HarnessMessage[];
  if (input.confirmation) {
    const outcome = confirmAction(conversation, input.confirmation.operationId, input.confirmation.accepted);
    conversation.state.messages.push({ id: randomUUID(), createdAt: Date.now(), role: "user", text: input.confirmation.accepted ?
      ({ pl: "Potwierdzam", en: "Confirm", de: "Bestätigen" })[input.locale] : ({ pl: "Anuluję", en: "Cancel", de: "Abbrechen" })[input.locale] });
    messages = [{ role: "user", content: [toolResult(outcome.callId, outcome.result)] }];
  } else {
    const text = input.message!.trim();
    conversation.state.messages.push({ id: randomUUID(), createdAt: Date.now(), role: "user", text });
    messages = [{ role: "user", content: [{ text }] }];
  }
  conversation.requests.add(input.requestId);
  emit({ type: "state", state: publicState(conversation) });
  let outputTokens = 0;
  // Each handoff returns only matching toolResult blocks to the SAME AWS session.
  // Never replay assistant toolUse or accept toolResult/history from a browser.
  for (let iteration = 0; iteration < 4; iteration++) {
    signal.throwIfAborted();
    const answer = { id: randomUUID(), createdAt: Date.now(), role: "assistant" as const, text: "" };
    const result = await invoke(conversation, messages, signal, text => {
      if (!answer.text) { answer.createdAt = Date.now(); conversation.state.messages.push(answer); }
      answer.text += text;
      emit({ type: "delta", id: answer.id, text, createdAt: answer.createdAt });
    });
    outputTokens += result.outputTokens;
    if (outputTokens > 4000) throw new Error("turn_limit");
    if (!result.tools.length) { emit({ type: "state", state: publicState(conversation) }); return; }
    // Serialize preparations: one outstanding UI approval, no competing mutations.
    if (result.tools.filter(tool => tool.name.startsWith("prepare_")).length > 1) throw new Error("multiple_pending_actions");
    const results: HarnessContentBlock[] = [];
    for (let index = 0; index < result.tools.length; index++) {
      const call = result.tools[index];
      if (call.name.startsWith("prepare_") && result.tools.length !== 1) {
        results.push(toolResult(call.id, { error: "prepare_action_separately" })); continue;
      }
      const outcome = executeTool(conversation, call);
      if (outcome.pending) { emit({ type: "state", state: publicState(conversation) }); return; }
      emit({ type: "state", state: publicState(conversation) });
      results.push(toolResult(call.id, outcome.result));
    }
    messages = [{ role: "user", content: results }];
  }
  throw new Error("turn_limit");
}
