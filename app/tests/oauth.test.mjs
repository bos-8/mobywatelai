import assert from "node:assert/strict";
import test from "node:test";
import { InvokeHarnessCommand } from "@aws-sdk/client-bedrock-agentcore";
import { createAccessTokenProvider } from "../src/server/assistant/oauth.ts";
import { createOAuthHarnessClient } from "../src/server/assistant/harness.ts";

const config = { tokenUrl: "https://test.auth.eu-central-1.amazoncognito.com/oauth2/token", clientId: "testclient", clientSecret: "test-secret-only", scope: "mobywatelai/invoke" };
const token = "eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.signature";
const ok = () => Response.json({ access_token: token, token_type: "Bearer", expires_in: 3600 });

test("OAuth token is cached, refreshed before expiry and shared by concurrent requests", async () => {
  let count = 0, clock = 1000;
  const provider = createAccessTokenProvider(config, async (url, options) => {
    count++;
    assert.equal(url, config.tokenUrl);
    assert.equal(options.headers.Authorization, `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64")}`);
    assert.equal(options.body.get("grant_type"), "client_credentials");
    assert.equal(options.body.get("scope"), config.scope);
    assert.equal(options.redirect, "error");
    return ok();
  }, () => clock);
  assert.deepEqual(await Promise.all([provider(), provider(), provider()]), [token, token, token]);
  assert.equal(count, 1);
  await provider(); assert.equal(count, 1);
  clock += 3540_000;
  await provider(); assert.equal(count, 2);
});

test("OAuth failure does not leak upstream content or poison subsequent attempts", async () => {
  let count = 0;
  const provider = createAccessTokenProvider(config, async () => ++count === 1 ? new Response("secret-upstream-details", { status: 401 }) : ok());
  await assert.rejects(provider(), { message: "oauth_unavailable" });
  assert.equal(await provider(), token);
  const invalid = createAccessTokenProvider(config, async () => Response.json({ access_token: token, expires_in: 3600 }));
  await assert.rejects(invalid(), { message: "oauth_invalid_response" });
});

test("Harness SDK sends Bearer JWT directly without resolving AWS credentials", async () => {
  let captured;
  const client = createOAuthHarnessClient(config, { handle: async request => { captured = request; throw new Error("captured_request"); } }, async () => token);
  try {
    await assert.rejects(client.send(new InvokeHarnessCommand({ harnessArn: "arn:aws:bedrock-agentcore:eu-central-1:123456789012:harness/test-Ab12345678", runtimeSessionId: "00000000-0000-0000-0000-000000000001", messages: [{ role: "user", content: [{ text: "Hello" }] }] })), /captured_request/);
    assert.equal(captured.hostname, "bedrock-agentcore.eu-central-1.amazonaws.com");
    assert.equal(captured.path, "/harnesses/invoke");
    assert.equal(captured.headers.authorization, `Bearer ${token}`);
    assert.equal(captured.headers["x-amz-security-token"], undefined);
  } finally { client.destroy(); }
});
