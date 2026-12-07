import type { MetadataRoute } from "next";

const SITE = (process.env.NEXT_PUBLIC_APP_URL || "https://www.ranceldatahub.shop").replace(/\/+$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or account-only areas that shouldn't show up in search.
      disallow: ["/admin", "/agent$", "/agent/", "/api/", "/orders", "/downloads", "/login", "/register"],
    },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
