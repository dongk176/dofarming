import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { APP_NAME } from "@/lib/constants";
import { getCurrentUser } from "@/lib/session";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.dofarming.co.kr";
const siteDescription =
  "유튜브, 넷플릭스, 티빙, 디즈니플러스, 웨이브까지. 지금 볼 만한 콘텐츠를 사람들이 직접 추천하는 도파민 콘텐츠 추천앱.";
const shareImage = {
  url: "/images/home-feature-card.png",
  width: 1672,
  height: 941,
  alt: "도파밍 - 오늘의 도파민 콘텐츠 추천"
};
const keywords = [
  "도파밍",
  "dopaming",
  "도파민 추천앱",
  "콘텐츠 추천",
  "영상 추천",
  "OTT 추천",
  "넷플릭스 추천",
  "유튜브 추천",
  "티빙 추천",
  "디즈니플러스 추천",
  "웨이브 추천",
  "쿠팡플레이 추천",
  "영화 추천",
  "드라마 추천",
  "예능 추천",
  "애니 추천",
  "밥친구",
  "시간순삭",
  "오늘 뭐 보지",
  "도파민 터짐"
];

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: APP_NAME,
  title: {
    default: `${APP_NAME} - 넷플릭스, 유튜브, OTT 콘텐츠 추천앱`,
    template: `%s | ${APP_NAME}`
  },
  description: siteDescription,
  keywords,
  authors: [{ name: APP_NAME }],
  creator: APP_NAME,
  publisher: APP_NAME,
  category: "entertainment",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png", sizes: "32x32" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/icon-512.png", type: "image/png", sizes: "512x512" }
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
    shortcut: "/favicon.ico"
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    title: `${APP_NAME} - 넷플릭스, 유튜브, OTT 콘텐츠 추천앱`,
    description: siteDescription,
    images: [shareImage]
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} - 넷플릭스, 유튜브, OTT 콘텐츠 추천앱`,
    description: siteDescription,
    images: [shareImage.url]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "black-translucent"
  }
};

export const viewport: Viewport = {
  themeColor: "#080a10",
  viewportFit: "cover"
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: APP_NAME,
    alternateName: "Dopaming",
    url: siteUrl,
    applicationCategory: "EntertainmentApplication",
    operatingSystem: "Web",
    description: siteDescription,
    image: new URL(shareImage.url, siteUrl).toString(),
    inLanguage: "ko-KR",
    keywords: keywords.join(", ")
  };

  return (
    <html lang="ko">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <AppShell user={user}>{children}</AppShell>
      </body>
    </html>
  );
}
