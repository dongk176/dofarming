type KakaoTokenResponse = {
  access_token?: string;
  token_type?: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
};

type KakaoUserResponse = {
  id?: number;
  properties?: {
    nickname?: string;
    profile_image?: string;
    thumbnail_image?: string;
  };
  kakao_account?: {
    profile?: {
      nickname?: string;
      profile_image_url?: string;
      thumbnail_image_url?: string;
    };
    email?: string;
  };
};

function readEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function getKakaoRestApiKey() {
  return readEnv("KAKAO_REST_API_KEY");
}

function getKakaoClientSecret() {
  return readEnv("KAKAO_CLIENT_SECRET");
}

export function getKakaoRedirectUri(request: Request) {
  const baseUrl = readEnv("NEXT_PUBLIC_APP_URL") ?? new URL(request.url).origin;
  return readEnv("KAKAO_REDIRECT_URI") ?? `${baseUrl.replace(/\/$/, "")}/api/auth/kakao/callback`;
}

export function buildKakaoAuthorizeUrl({ redirectUri, state }: { redirectUri: string; state: string }) {
  const restApiKey = getKakaoRestApiKey();

  if (!restApiKey) {
    throw new Error("KAKAO_REST_API_KEY is not configured");
  }

  const url = new URL("https://kauth.kakao.com/oauth/authorize");
  url.searchParams.set("client_id", restApiKey);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("state", state);

  return url;
}

export async function exchangeKakaoCode({ code, redirectUri }: { code: string; redirectUri: string }) {
  const restApiKey = getKakaoRestApiKey();

  if (!restApiKey) {
    throw new Error("KAKAO_REST_API_KEY is not configured");
  }

  const clientSecret = getKakaoClientSecret();
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: restApiKey,
    redirect_uri: redirectUri,
    code
  });

  if (clientSecret) {
    body.set("client_secret", clientSecret);
  }

  const response = await fetch("https://kauth.kakao.com/oauth/token", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded;charset=utf-8"
    },
    body
  });
  const data = (await response.json().catch(() => null)) as KakaoTokenResponse | null;

  if (!response.ok || !data?.access_token) {
    const error = data?.error_description ?? data?.error ?? "Kakao token exchange failed";
    throw new Error(`Kakao token exchange failed: ${response.status} ${error}`);
  }

  return data.access_token;
}

export async function fetchKakaoUser(accessToken: string) {
  const response = await fetch("https://kapi.kakao.com/v2/user/me", {
    headers: {
      authorization: `Bearer ${accessToken}`
    }
  });
  const data = (await response.json().catch(() => null)) as KakaoUserResponse | null;

  if (!response.ok || !data?.id) {
    throw new Error(`Kakao user fetch failed: ${response.status}`);
  }

  return {
    kakaoId: String(data.id),
    nickname: data.kakao_account?.profile?.nickname ?? data.properties?.nickname ?? `카카오${data.id}`,
    profileImageUrl: data.kakao_account?.profile?.profile_image_url ?? data.properties?.profile_image ?? null
  };
}
