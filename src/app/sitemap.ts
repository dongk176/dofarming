import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.dofarming.co.kr";

const routes = ["", "/about", "/feed", "/rules/spoiler", "/legal/terms", "/legal/privacy", "/login"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/feed" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/feed" ? 0.9 : 0.7
  }));
}
