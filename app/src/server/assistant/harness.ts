import "server-only";
import { BedrockAgentCoreClient, InvokeHarnessCommand, type BedrockAgentCoreClientConfig, type HarnessMessage, type HarnessTool, type HarnessInlineFunctionConfig, type InvokeHarnessCommandInput } from "@aws-sdk/client-bedrock-agentcore";
import { fromIni } from "@aws-sdk/credential-providers";
import definitions from "../../../../infra/aws/harness/config/tools.json" with { type: "json" };
import { getAssistantConfig } from "./config.ts";
import { assistantPrompt } from "./prompt.ts";
import { readHarnessStream } from "./stream.ts";
import { createAccessTokenProvider } from "./oauth.ts";
import type { Conversation } from "./store.ts";

const tools: HarnessTool[] = definitions.map(tool => ({ type: "inline_function", name: tool.name,
  // A JSON import is a Smithy Document; TS synthesizes optional undefined fields
  // for heterogeneous JSON array members, although no such fields exist on wire.
  config: { inlineFunction: { description: tool.description, inputSchema: tool.inputSchema as unknown as HarnessInlineFunctionConfig["inputSchema"] } } }));
let client: BedrockAgentCoreClient | undefined;
let clientKey = "";
export function createOAuthHarnessClient(oauth: ReturnType<typeof getAssistantConfig>["oauth"], requestHandler?: BedrockAgentCoreClientConfig["requestHandler"], accessToken = createAccessTokenProvider(oauth)) {
  // Preserve the SDK's event-stream decoder; replace only its IAM signing scheme.
  return new BedrockAgentCoreClient({ region: "eu-central-1", maxAttempts: 1, requestHandler,
    httpAuthSchemeProvider: () => [{ schemeId: "smithy.api#httpBearerAuth" }],
    httpAuthSchemes: [{ schemeId: "smithy.api#httpBearerAuth",
      identityProvider: () => async () => ({ token: await accessToken(), expiration: undefined }),
      signer: { sign: async (request, identity) => {
        const token = (identity as typeof identity & { token: string }).token;
        request.headers.authorization = `Bearer ${token}`;
        return request;
      } },
    }],
  });
}
export async function invokeHarness(conversation: Conversation, messages: HarnessMessage[], signal: AbortSignal, onText: (text: string) => void) {
  const config = getAssistantConfig();
  const userText = messages.flatMap(message => message.content).find(block => block?.text)?.text ?? "";
  // Safety decision points must produce real buttons, not a textual imitation.
  const choiceRequired = !/krwaw|nieprzytom|rann|poszkodowan/i.test(userText) && !/\d{9}/.test(userText) && /stłuczk|kolizj|torach|rogatk|wszyscy.{0,50}(bezpiecz|poza)/i.test(userText);
  const requestedTool = /^(zmień|ustaw|włącz)\s.*motyw.*(ciem|jasn|system)/i.test(userText) ? "prepare_preferences" : choiceRequired ? "offer_choices" : undefined;
  const input: InvokeHarnessCommandInput = {
    harnessArn: config.arn, qualifier: config.qualifier, runtimeSessionId: conversation.id,
    messages, tools, allowedTools: definitions.map(tool => `@${tool.name}`),
    systemPrompt: [{ text: assistantPrompt(conversation) }],
    model: { bedrockModelConfig: { modelId: config.model, apiFormat: "chat_completions", maxTokens: 700, temperature: 0.2, additionalParams: { tool_choice: requestedTool ? { type: "function", function: { name: requestedTool } } : "auto" } } },
    maxTokens: 4000, maxIterations: 4, timeoutSeconds: 30,
  };
  const nextKey = JSON.stringify([config.authMode, config.arn, config.profile, config.oauth]);
  if (!client || clientKey !== nextKey) {
    client?.destroy();
    client = config.authMode === "oauth" ? createOAuthHarnessClient(config.oauth) : new BedrockAgentCoreClient({ region: config.region, maxAttempts: 1,
      ...(config.profile ? { credentials: fromIni({ profile: config.profile }) } : {}) });
    clientKey = nextKey;
  }
  const response = await client.send(new InvokeHarnessCommand(input), { abortSignal: signal });
  if (!response.stream) throw new Error("incomplete_response");
  return readHarnessStream(response.stream, onText);
}
