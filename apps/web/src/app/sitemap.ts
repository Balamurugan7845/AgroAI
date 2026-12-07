import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://agro-ai-olive.vercel.app";

interface SchemeItem {
  id: number;
  slug?: string;
  name_en?: string;
  verification_status?: string;
  updated_at?: string;
  last_verified_date?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const basePages: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/features`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/schemes`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${siteUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  // Dynamically include only available & verified government schemes
  try {
    const backendOrigin =
      process.env.BACKEND_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/api(\/v\d+)?\/?$/, "") ||
      "http://localhost:5000";

    const res = await fetch(`${backendOrigin}/api/v1/schemes`, {
      next: { revalidate: 3600 },
    });

    if (res.ok) {
      const schemes: SchemeItem[] = await res.json();

      // Filter only currently available and verified schemes
      const availableSchemes = Array.isArray(schemes)
        ? schemes.filter((s) => {
            const status = (s.verification_status || "").toUpperCase();
            return status === "VERIFIED" || status === "ACTIVE" || status === "" || !status;
          })
        : [];

      const availableSchemeEntries: MetadataRoute.Sitemap = availableSchemes.map((s) => ({
        url: `${siteUrl}/schemes/${s.id}`,
        lastModified: s.updated_at ? new Date(s.updated_at) : new Date(),
        changeFrequency: "weekly",
        priority: 0.85,
      }));

      return [...basePages, ...availableSchemeEntries];
    }
  } catch (err) {
    console.warn("Sitemap: Failed to query available government schemes, serving base pages.", err);
  }

  return basePages;
}
