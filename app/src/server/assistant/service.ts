import "server-only";
import { randomUUID } from "node:crypto";
import type { HarnessMessage, HarnessContentBlock } from "@aws-sdk/client-bedrock-agentcore";
import type { AssistantEvent, AssistantRequest } from "../../schema/assistant.ts";
import { invokeHarness } from "./harness.ts";
import { executeTool, confirmAction } from "./tools.ts";
import { AssistantError, publicState, resetConversation, type Conversation } from "./store.ts";
import { createAnswerGate } from "./answer-gate.ts";
import { isProfileReadTool, requiredProfileReadForMessage } from "./tool-routing.ts";
import { isReadabilityRequest, proposeReadableContrast, READABILITY_COPY } from "./readability.ts";
import { detectMessageLanguage, explicitLanguageRequest, requestedTheme, proposalCopy, proposeUiPreference } from "./preference-proposals.ts";
import { respondToDisorientation } from "./disorientation.ts";
import { needsContextRead } from "./app-context.ts";
import { parseAssistantAppContext } from "../../schema/assistant-context.ts";

type Emit = (event: AssistantEvent) => void;
function toolResult(id: string, result: Record<string, unknown>): HarnessContentBlock {
  return { toolResult: { toolUseId: id, content: [{ text: JSON.stringify(result) }], status: result.error ? "error" : "success" } };
}
export async function runAssistantTurn(conversation: Conversation, input: AssistantRequest, signal: AbortSignal, emit: Emit, invoke = invokeHarness) {
  signal.throwIfAborted();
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
  if (input.appContext) {
    const appContext = parseAssistantAppContext(input.appContext, conversation.personaId);
    if (!appContext) throw new AssistantError("invalid_request");
    conversation.appContext = { ...conversation.appContext, ...appContext };
  }
  let messages: HarnessMessage[];
  if (input.confirmation) {
    const appAction = conversation.pending?.source === "app" ? conversation.pending.action : undefined;
    const nativePromptCopy = conversation.pending?.action.promptCopy;
    const pendingLanguage = conversation.pending?.action.language;
    const outcome = confirmAction(conversation, input.confirmation.operationId, input.confirmation.accepted);
    if (pendingLanguage && !input.confirmation.accepted) conversation.declinedLanguages = [...new Set([...(conversation.declinedLanguages ?? []), pendingLanguage])];
    if (appAction?.prompt) {
      const copy = appAction.prompt === "readability" ? READABILITY_COPY[appAction.promptLocale ?? input.locale] : proposalCopy(appAction, input.locale);
      conversation.requests.add(input.requestId);
      conversation.state.messages.push({ id: randomUUID(), role: "user", createdAt: Date.now(), text: input.confirmation.accepted ? copy.yes : copy.no },
        { id: randomUUID(), role: "assistant", createdAt: Date.now(), text: outcome.result.status === "confirmed" ? copy.confirmed : outcome.result.status === "expired" ? copy.expired : copy.cancelled,
          ...(outcome.result.status === "confirmed" && conversation.interruptedQuestion ? { resumeQuestion: conversation.interruptedQuestion } : {}) });
      emit({ type: "state", state: publicState(conversation) }); return;
    }
    if (!outcome.callId) throw new Error("missing_native_tool_result_id");
    conversation.state.messages.push({ id: randomUUID(), createdAt: Date.now(), role: "user", text: input.confirmation.accepted ?
      nativePromptCopy?.yes ?? ({ pl: "Potwierdzam", en: "Confirm", de: "Bestätigen" })[input.locale] : nativePromptCopy?.no ?? ({ pl: "Anuluję", en: "Cancel", de: "Abbrechen" })[input.locale] });
    messages = [{ role: "user", content: [toolResult(outcome.callId, outcome.result)] }];
  } else {
    const text = input.message!.trim();
    if (text === conversation.interruptedQuestion) conversation.interruptedQuestion = undefined;
    const previousQuestion = [...conversation.state.messages].reverse().find(message => message.role === "user" &&
      !isReadabilityRequest(message.text) && !requestedTheme(message.text) && !explicitLanguageRequest(message.text) &&
      /\?|^(czy |jak |kiedy |ile |what |how |when |wie |wann )/i.test(message.text))?.text;
    conversation.state.messages.push({ id: randomUUID(), createdAt: Date.now(), role: "user", text });
    if (respondToDisorientation(conversation, text)) { conversation.requests.add(input.requestId); emit({ type: "state", state: publicState(conversation) }); return; }
    const messageLanguage = detectMessageLanguage(text), theme = requestedTheme(text), language = explicitLanguageRequest(text);
    if (theme) { conversation.interruptedQuestion ??= previousQuestion; conversation.requests.add(input.requestId); proposeUiPreference(conversation, { theme }, messageLanguage ?? conversation.locale); emit({ type: "state", state: publicState(conversation) }); return; }
    if (isReadabilityRequest(text)) {
      conversation.interruptedQuestion ??= previousQuestion; conversation.requests.add(input.requestId); proposeReadableContrast(conversation, messageLanguage ?? conversation.locale);
      emit({ type: "state", state: publicState(conversation) }); return;
    }
    const targetLanguage = language ?? (messageLanguage && messageLanguage !== conversation.locale && !conversation.declinedLanguages?.includes(messageLanguage) ? messageLanguage : null);
    if (targetLanguage) { conversation.interruptedQuestion ??= language ? previousQuestion : text; conversation.requests.add(input.requestId); proposeUiPreference(conversation, { language: targetLanguage }, targetLanguage); emit({ type: "state", state: publicState(conversation) }); return; }
    messages = [...(conversation.seedMessages ?? []).map(message => ({ role: message.role, content: [{ text: message.text }] })), { role: "user", content: [{ text }] }];
  }
  conversation.requests.add(input.requestId);
  emit({ type: "state", state: publicState(conversation) });
  let outputTokens = 0;
  const requiredRead = needsContextRead(input.message ?? "", conversation) ? "read_app_context" : requiredProfileReadForMessage(input.message ?? "");
  let readCompleted = !requiredRead, repairs = 0;
  if (requiredRead) emit({ type: "progress", phase: "collecting" });
  // Each handoff returns only matching toolResult blocks to the SAME AWS session.
  // Never replay assistant toolUse or accept toolResult/history from a browser.
  for (let iteration = 0; iteration < 4; iteration++) {
    signal.throwIfAborted();
    const answer = { id: randomUUID(), createdAt: Date.now(), role: "assistant" as const, text: "" };
    const gate = createAnswerGate(text => {
      if (!answer.text) { answer.createdAt = Date.now(); conversation.state.messages.push(answer); }
      answer.text += text;
      emit({ type: "delta", id: answer.id, text, createdAt: answer.createdAt });
    }, !readCompleted);
    const result = await invoke(conversation, messages, signal, gate.push, { requiredTool: !readCompleted ? requiredRead : undefined });
    conversation.seedMessages = undefined;
    const internalReply = gate.finish();
    outputTokens += result.outputTokens;
    if (outputTokens > 4000) throw new Error("turn_limit");
    if (!result.tools.length) {
      if (internalReply || !readCompleted) {
        if (repairs++ >= 1) throw new Error("invalid_assistant_response");
        // Never interpret prose as an executable tool call or invent a toolUseId.
        messages = [{ role: "user", content: [{ text: "Poprzednia odpowiedź zawierała wewnętrzną nazwę funkcji lub pomijała wymagany odczyt. Jeśli potrzebujesz narzędzia, wywołaj je natywnie. Pytanie z wyborami wyświetl jako prawdziwe przyciski. Następnie odpowiedz prostym językiem interfejsu, bez nazw funkcji i argumentów. Nie przygotowuj zmian, których użytkownik nie zlecił." }] }];
        continue;
      }
      emit({ type: "state", state: publicState(conversation) }); return;
    }
    // Serialize preparations: one outstanding UI approval, no competing mutations.
    if (result.tools.filter(tool => tool.name.startsWith("prepare_")).length > 1) throw new Error("multiple_pending_actions");
    const results: HarnessContentBlock[] = [];
    for (let index = 0; index < result.tools.length; index++) {
      const call = result.tools[index];
      if (call.name.startsWith("prepare_") && result.tools.length !== 1) {
        results.push(toolResult(call.id, { error: "prepare_action_separately" })); continue;
      }
      if (isProfileReadTool(call.name)) emit({ type: "progress", phase: "collecting" });
      const outcome = executeTool(conversation, call);
      if (call.name === requiredRead && !outcome.result.error) readCompleted = true;
      if (outcome.pending) { emit({ type: "state", state: publicState(conversation) }); return; }
      emit({ type: "state", state: publicState(conversation) });
      results.push(toolResult(call.id, outcome.result));
    }
    messages = [{ role: "user", content: results }];
    emit({ type: "progress", phase: readCompleted ? "answering" : "collecting" });
  }
  throw new Error("turn_limit");
}
