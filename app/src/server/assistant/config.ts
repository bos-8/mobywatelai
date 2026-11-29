import "server-only";

export function getAssistantConfig() {
  const region = process.env.AWS_REGION?.trim() || "eu-central-1";
  const arn = process.env.HARNESS_ARN?.trim() || "";
  const model = process.env.HARNESS_MODEL_ID?.trim() || "qwen.qwen3-next-80b-a3b-instruct";
  const qualifier = process.env.HARNESS_ENDPOINT_NAME?.trim() || "DEFAULT";
  if (region !== "eu-central-1" || !/^arn:aws:bedrock-agentcore:eu-central-1:\d{12}:harness\/[A-Za-z][A-Za-z0-9_]{0,39}-[A-Za-z0-9]{10}$/.test(arn) ||
    model !== "qwen.qwen3-next-80b-a3b-instruct" || !/^[A-Za-z][A-Za-z0-9_]{0,47}$/.test(qualifier)) throw new Error("assistant_not_configured");
  // The SDK constructs and signs its endpoint. Never fetch an arbitrary env/client URL.
  const expectedUrl = new URL(`https://bedrock-agentcore.${region}.amazonaws.com/harnesses/invoke`);
  expectedUrl.searchParams.set("harnessArn", arn);
  if (process.env.HARNESS_API_URL?.trim()) {
    const configured = new URL(process.env.HARNESS_API_URL.trim());
    if (configured.origin !== expectedUrl.origin || configured.pathname !== expectedUrl.pathname ||
      configured.searchParams.get("harnessArn") !== arn) throw new Error("assistant_not_configured");
  }
  const seconds = Number(process.env.HARNESS_TIMEOUT_SECONDS || 120);
  if (!Number.isInteger(seconds) || seconds < 30 || seconds > 180) throw new Error("assistant_not_configured");
  const namespace = process.env.SESSION_NAMESPACE?.trim() || "mobywatelai-dev";
  const cookieName = process.env.SESSION_COOKIE_NAME?.trim() || "mobywatelai_dev_session";
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(cookieName) || !/^[a-zA-Z0-9_-]{1,80}$/.test(namespace)) throw new Error("assistant_not_configured");
  const authMode = process.env.HARNESS_AUTH_MODE?.trim() || "oauth";
  if (authMode !== "oauth" && authMode !== "iam") throw new Error("assistant_not_configured");
  const oauth = {
    tokenUrl: process.env.HARNESS_OAUTH_TOKEN_URL?.trim() || "",
    clientId: process.env.HARNESS_OAUTH_CLIENT_ID?.trim() || "",
    clientSecret: process.env.HARNESS_OAUTH_CLIENT_SECRET?.trim() || "",
    scope: process.env.HARNESS_OAUTH_SCOPE?.trim() || "mobywatelai/invoke",
  };
  if (authMode === "oauth") {
    const url = new URL(oauth.tokenUrl);
    if (url.protocol !== "https:" || !/^[a-z0-9-]+\.auth\.eu-central-1\.amazoncognito\.com$/.test(url.hostname) ||
      url.username || url.password || url.port || url.search || url.hash || url.pathname !== "/oauth2/token" ||
      !/^[a-z0-9]{1,128}$/.test(oauth.clientId) || !/^[\x21-\x7e]{16,256}$/.test(oauth.clientSecret) || oauth.scope !== "mobywatelai/invoke") throw new Error("assistant_not_configured");
  }
  return { region, arn, model, qualifier, timeoutMs: seconds * 1000, profile: process.env.AWS_PROFILE?.trim() || undefined, namespace, cookieName, authMode, oauth };
}
