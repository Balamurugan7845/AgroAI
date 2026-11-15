import type { MetadataRoute } from "next";

const siteUrl = "https://agro-ai-olive.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/auth/", "/onboarding/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
