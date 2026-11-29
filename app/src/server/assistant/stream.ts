import type { InvokeHarnessStreamOutput } from "@aws-sdk/client-bedrock-agentcore";
import type { ToolCall } from "./tools.ts";

/** Consume the entire SDK stream; an HTTP 200 alone is not a completed turn. */
export async function readHarnessStream(stream: AsyncIterable<InvokeHarnessStreamOutput>, onText: (text: string) => void) {
  const calls = new Map<number, { name: string; id: string; raw: string }>();
  let stopReason = "", outputTokens = 0, textLength = 0;
  for await (const event of stream) {
    if (event.validationException || event.internalServerException || event.runtimeClientError || event.$unknown) {
      throw new Error(event.validationException ? "ValidationException" : event.internalServerException ? "InternalServerException" : "RuntimeClientError");
    }
    const start = event.contentBlockStart;
    if (start?.start?.toolUse) {
      const tool = start.start.toolUse;
      if (!tool.name || !tool.toolUseId || calls.has(start.contentBlockIndex!)) throw new Error("invalid_tool_stream");
      calls.set(start.contentBlockIndex!, { name: tool.name, id: tool.toolUseId, raw: "" });
    }
    const delta = event.contentBlockDelta;
    if (delta?.delta?.text) {
      textLength += delta.delta.text.length;
      if (textLength > 16_000) throw new Error("response_limit");
      onText(delta.delta.text);
    }
    if (delta?.delta?.toolUse) {
      const tool = calls.get(delta.contentBlockIndex!);
      if (!tool) throw new Error("invalid_tool_stream");
      tool.raw += delta.delta.toolUse.input ?? "";
      if (tool.raw.length > 4096) throw new Error("invalid_tool_stream");
    }
    if (event.messageStop) stopReason = event.messageStop.stopReason ?? "";
    if (event.metadata?.usage) outputTokens += event.metadata.usage.outputTokens ?? 0;
  }
  if (!stopReason || (stopReason === "end_turn" && !textLength)) throw new Error("incomplete_response");
  const tools: ToolCall[] = [];
  if (stopReason === "tool_use") {
    if (!calls.size || calls.size > 4) throw new Error("invalid_tool_stream");
    for (const tool of calls.values()) tools.push({ name: tool.name, id: tool.id, input: JSON.parse(tool.raw || "{}") });
    if (new Set(tools.map(tool => tool.id)).size !== tools.length) throw new Error("invalid_tool_stream");
  } else if (calls.size || stopReason !== "end_turn") throw new Error("turn_limit");
  return { tools, outputTokens };
}
