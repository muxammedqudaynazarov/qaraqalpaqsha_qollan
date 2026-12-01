import type { MetadataRoute } from "next";

const site = () => (process.env.SITE_URL ?? "https://qollan.uz").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/search", "/sandbox", "/api/", "/admin", "/login", "/register"] },
    sitemap: `${site()}/sitemap.xml`,
  };
}
