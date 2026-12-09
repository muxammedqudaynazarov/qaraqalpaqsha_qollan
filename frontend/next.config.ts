import type { NextConfig } from "next";
import { STATIC_SECURITY_HEADERS } from "./src/lib/security";

// Cache Components o'chirilgan: sahifalar so'rov vaqtida render qilinadi, API javoblari
// fetch keshida tag'lar bilan saqlanadi (build vaqtida backend kerak emas).
const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Eski (qoraqalpoqcha) manzillardan yangi inglizcha manzillarga doimiy yo'naltirish.
  async redirects() {
    const moved: [string, string][] = [
      ["/sabaqliqlar", "/tutorials"], ["/aniqlamaliqlar", "/reference"], ["/maqalalar", "/news"], ["/articles", "/news"],
      ["/retseptler", "/recipes"], ["/amaliyat", "/practice"], ["/izlew", "/search"], ["/tiller", "/languages"],
      ["/haqqinda", "/about"], ["/jardem", "/help"], ["/materiallardi-paydalaniw", "/terms"],
      // Panel endi /dashboard da (foydalanuvchilar uchun ham, faqat admin emas).
      ["/admin", "/dashboard"],
    ];
    return moved.flatMap(([from, to]) => [
      { source: from, destination: to, permanent: true },
      { source: `${from}/:path*`, destination: `${to}/:path*`, permanent: true },
    ]);
  },
  async headers() {
    return [{ source: "/:path*", headers: STATIC_SECURITY_HEADERS }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
