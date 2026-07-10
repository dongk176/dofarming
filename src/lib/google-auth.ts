type GoogleTokenResponse = {
  access_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
  id_token?: string;
  error?: string;
  error_description?: string;
};

type GoogleUserResponse = {
  sub?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  email?: string;
  email_verified?: boolean;
};

function readEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function getGoogleClientId() {
  return readEnv("GOOGLE_CLIENT_ID");
}

function getGoogleClientSecret() {
  return readEnv("GOOGLE_CLIENT_SECRET");
}

export function getGoogleRedirectUri(request: Request) {
  const baseUrl = readEnv("NEXT_PUBLIC_APP_URL") ?? new URL(request.url).origin;
  return readEnv("GOOGLE_REDIRECT_URI") ?? `${baseUrl.replace(/\/$/, "")}/api/auth/google/callback`;
}

export function buildGoogleAuthorizeUrl({ redirectUri, state }: { redirectUri: string; state: string }) {
  const clientId = getGoogleClientId();

  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID is not configured");
  }

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);

  return url;
}

export async function exchangeGoogleCode({ code, redirectUri }: { code: string; redirectUri: string }) {
  const clientId = getGoogleClientId();
  const clientSecret = getGoogleClientSecret();

  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID is not configured");
  }

  if (!clientSecret) {
    throw new Error("GOOGLE_CLIENT_SECRET is not configured");
  }

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded;charset=utf-8"
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code
    })
  });
  const data = (await response.json().catch(() => null)) as GoogleTokenResponse | null;

  if (!response.ok || !data?.access_token) {
    const error = data?.error_description ?? data?.error ?? "Google token exchange failed";
    throw new Error(`Google token exchange failed: ${response.status} ${error}`);
  }

  return data.access_token;
}

export async function fetchGoogleUser(accessToken: string) {
  const response = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: {
      authorization: `Bearer ${accessToken}`
    }
  });
  const data = (await response.json().catch(() => null)) as GoogleUserResponse | null;

  if (!response.ok || !data?.sub) {
    throw new Error(`Google user fetch failed: ${response.status}`);
  }

  return {
    googleId: data.sub,
    nickname: data.name ?? data.email?.split("@")[0] ?? `구글${data.sub.slice(0, 8)}`,
    profileImageUrl: data.picture ?? null
  };
}
