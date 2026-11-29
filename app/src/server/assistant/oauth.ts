import "server-only";

export type OAuthConfig = { tokenUrl: string; clientId: string; clientSecret: string; scope: string };

/** One in-flight token request per process. Tokens never enter session/browser state. */
export function createAccessTokenProvider(config: OAuthConfig, fetchToken = fetch, now = Date.now) {
  let cached: { token: string; expiresAt: number } | undefined;
  let pending: Promise<string> | undefined;
  return async function accessToken() {
    if (cached && cached.expiresAt - now() > 60_000) return cached.token;
    if (pending) return pending;
    pending = (async () => {
      const response = await fetchToken(config.tokenUrl, {
        method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(10_000),
        headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64")}` },
        body: new URLSearchParams({ grant_type: "client_credentials", scope: config.scope }),
      });
      // Never include response bodies, credentials or upstream errors in logs.
      if (!response.ok) { await response.body?.cancel(); throw new Error("oauth_unavailable"); }
      const value = await response.json();
      if (value.token_type?.toLowerCase() !== "bearer" || typeof value.access_token !== "string" ||
        !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value.access_token) || value.access_token.length > 16_000 ||
        !Number.isInteger(value.expires_in) || value.expires_in < 120 || value.expires_in > 86_400) throw new Error("oauth_invalid_response");
      cached = { token: value.access_token, expiresAt: now() + value.expires_in * 1000 };
      return cached.token;
    })();
    try { return await pending; } finally { pending = undefined; }
  };
}
