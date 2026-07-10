type AppOpenTarget = {
  appUrl: string;
  webUrl: string;
  appName: string;
};

function isAndroid(userAgent: string) {
  return /android/i.test(userAgent);
}

function isIOS(userAgent: string) {
  return /iphone|ipad|ipod/i.test(userAgent);
}

function getYouTubeVideoId(url: string) {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\./, "");

    if (hostname === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    }

    if (!hostname.endsWith("youtube.com")) {
      return null;
    }

    if (parsed.pathname === "/watch") {
      return parsed.searchParams.get("v");
    }

    const [, route, id] = parsed.pathname.split("/");

    if (route && ["embed", "shorts", "live"].includes(route) && id) {
      return id;
    }

    return null;
  } catch {
    return null;
  }
}

export function getAppOpenTarget({ url, platform, userAgent }: { url: string; platform: string; userAgent: string }): AppOpenTarget | null {
  if (platform !== "유튜브" || (!isAndroid(userAgent) && !isIOS(userAgent))) {
    return null;
  }

  const videoId = getYouTubeVideoId(url);

  if (!videoId) {
    return null;
  }

  const webUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;

  if (isAndroid(userAgent)) {
    return {
      appName: "유튜브",
      appUrl: `intent://www.youtube.com/watch?v=${encodeURIComponent(videoId)}#Intent;scheme=https;package=com.google.android.youtube;S.browser_fallback_url=${encodeURIComponent(webUrl)};end`,
      webUrl
    };
  }

  return {
    appName: "유튜브",
    appUrl: `youtube://watch?v=${encodeURIComponent(videoId)}`,
    webUrl
  };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function scriptJson(value: string) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function renderAppOpenFallbackPage(target: AppOpenTarget) {
  const appName = escapeHtml(target.appName);
  const webUrl = escapeHtml(target.webUrl);
  const appUrlScript = scriptJson(target.appUrl);
  const webUrlScript = scriptJson(target.webUrl);

  return `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>${appName} 앱으로 이동 중</title>
    <style>
      :root { color-scheme: dark; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: #080a10;
        color: #f4f4f5;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      main {
        width: min(100% - 32px, 420px);
        border: 1px solid rgba(255,255,255,.1);
        background: #11151d;
        padding: 24px;
        text-align: center;
      }
      h1 { margin: 0; font-size: 22px; line-height: 1.3; }
      p { margin: 12px 0 0; color: #a1a1aa; font-size: 14px; line-height: 1.6; }
      a {
        margin-top: 20px;
        display: inline-flex;
        width: 100%;
        height: 46px;
        align-items: center;
        justify-content: center;
        background: #d7ff00;
        color: #09090b;
        font-size: 14px;
        font-weight: 900;
        text-decoration: none;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>${appName} 앱으로 이동 중</h1>
      <p>앱이 열리지 않으면 잠시 후 웹 페이지로 이동합니다.</p>
      <a href="${webUrl}">웹에서 보기</a>
    </main>
    <script>
      const appUrl = ${appUrlScript};
      const webUrl = ${webUrlScript};
      let openedApp = false;

      function cancelFallback() {
        openedApp = true;
      }

      window.addEventListener("pagehide", cancelFallback);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) cancelFallback();
      });

      window.setTimeout(() => {
        if (!openedApp) window.location.replace(webUrl);
      }, 1200);

      window.location.href = appUrl;
    </script>
  </body>
</html>`;
}
