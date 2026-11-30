import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { assistantLocale, assistantPersona, parseAssistantRequest, type AssistantEvent } from "@/schema/assistant";
import { getAssistantConfig } from "@/server/assistant/config";
import { acquireTurn, replaceConversation, AssistantError, getConversation, publicState, SESSION_TTL_MS, continueConversationInLanguage } from "@/server/assistant/store";
import { runAssistantTurn } from "@/server/assistant/service";

export const runtime = "nodejs";
const noCache = { "Cache-Control": "no-store, private, no-transform", "X-Content-Type-Options": "nosniff" };
// Explicit identity prevents compression middleware from buffering tiny deltas.
const streamHeaders = { ...noCache, "Content-Type": "application/x-ndjson; charset=utf-8", "Content-Encoding": "identity", "X-Accel-Buffering": "no" };
function errorResponse(error: unknown) {
  const code = error instanceof AssistantError ? error.message : "assistant_not_configured";
  return NextResponse.json({ error: code }, { status: error instanceof AssistantError ? error.status : 503, headers: noCache });
}
function context(request: NextRequest, persona: unknown, language: unknown, contextId: unknown) {
  const config = getAssistantConfig(), personaId = assistantPersona(persona), locale = assistantLocale(language);
  if (!personaId || !locale || typeof contextId !== "string" || !/^[a-f0-9-]{36}$/i.test(contextId)) throw new AssistantError("invalid_request");
  const candidate = request.cookies.get(config.cookieName)?.value;
  const owner = candidate && /^[a-f0-9-]{36}$/i.test(candidate) ? candidate : randomUUID();
  return { config, owner, conversation: getConversation(owner, personaId, locale, config.namespace, contextId) };
}
function sessionCookie(request: NextRequest, value: ReturnType<typeof context>) {
  return { name: value.config.cookieName, value: value.owner, httpOnly: true, sameSite: "strict" as const,
    secure: request.nextUrl.protocol === "https:", path: "/", maxAge: SESSION_TTL_MS / 1000 };
}
export async function GET(request: NextRequest) {
  try {
    const current = context(request, request.nextUrl.searchParams.get("personaId"), request.nextUrl.searchParams.get("locale"), request.nextUrl.searchParams.get("contextId"));
    const response = NextResponse.json(publicState(current.conversation), { headers: noCache });
    response.cookies.set(sessionCookie(request, current));
    return response;
  } catch (error) { return errorResponse(error); }
}
async function readBody(request: NextRequest): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new AssistantError("invalid_request", 415);
  if (Number(request.headers.get("content-length")) > 49152) throw new AssistantError("request_too_large", 413);
  const reader = request.body?.getReader();
  if (!reader) throw new AssistantError("invalid_request");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 49152) { await reader.cancel(); throw new AssistantError("request_too_large", 413); }
      chunks.push(chunk.value);
    }
    try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { throw new AssistantError("invalid_request"); }
  } finally { reader.releaseLock(); }
}
export async function POST(request: NextRequest) {
  try {
    // Next normalizes loopback hosts in nextUrl; the browser Origin uses Host.
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() || request.nextUrl.protocol.slice(0, -1);
    const origin = `${protocol}://${request.headers.get("host")}`;
    if (request.headers.get("origin") !== origin || request.headers.get("sec-fetch-site") === "cross-site") throw new AssistantError("invalid_origin", 403);
    const input = parseAssistantRequest(await readBody(request));
    if (!input) throw new AssistantError("invalid_request");
    const current = context(request, input.personaId, input.locale, input.contextId);
    if (input.reset) {
      current.conversation = replaceConversation(current.owner, input.personaId, input.locale, current.config.namespace, input.contextId);
      const response = new NextResponse(JSON.stringify({type:"state",state:publicState(current.conversation)}) + "\n", {headers:streamHeaders});
      response.cookies.set(sessionCookie(request,current));
      return response;
    }
    const release = acquireTurn(current.conversation, current.owner);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), current.config.timeoutMs);
    const abort = () => controller.abort();
    current.conversation.cancel = abort;
    request.signal.addEventListener("abort", abort, { once: true });
    const encoder = new TextEncoder();
    // Older open clients only understand state/delta/error/ping events.
    const includeProgress = request.headers.get("x-assistant-progress") === "1";
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      async start(output) {
        const emit = (event: AssistantEvent) => {
          if (event.type === "progress" && !includeProgress) return;
          if (!controller.signal.aborted && !cancelled) output.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        };
        const heartbeat = setInterval(() => emit({ type: "ping" }), 10_000);
        try {
          await runAssistantTurn(current.conversation, input, controller.signal, emit);
          if (continueConversationInLanguage(current.owner, current.config.namespace, current.conversation)) emit({ type: "state", state: publicState(current.conversation) });
        } catch (error) {
          const name = error instanceof Error ? error.name : "UnknownError";
          const code = error instanceof AssistantError ? error.message : controller.signal.aborted ? "timeout" :
            /Credentials|Token|SSO/.test(name) ? "aws_session" : /Throttl/.test(name) ? "rate_limit" : "upstream_error";
          if (!(error instanceof AssistantError)) current.conversation.state.failed = true;
          // Log codes only; prompts, health records, credentials and raw AWS errors stay out of logs.
          console.error("assistant_request_failed", { code, errorType: name });
          if (!request.signal.aborted && !cancelled) {
            output.enqueue(encoder.encode(JSON.stringify({ type: "state", state: publicState(current.conversation) }) + "\n"));
            output.enqueue(encoder.encode(JSON.stringify({ type: "error", code }) + "\n"));
          }
        } finally {
          current.conversation.cancel = undefined;
          clearInterval(heartbeat);
          clearTimeout(timeout); request.signal.removeEventListener("abort", abort); release();
          if (!request.signal.aborted && !cancelled) output.close();
        }
      },
      cancel() { cancelled = true; controller.abort(); },
    });
    const response = new NextResponse(stream, { headers: streamHeaders });
    response.cookies.set(sessionCookie(request, current));
    return response;
  } catch (error) { return errorResponse(error); }
}
