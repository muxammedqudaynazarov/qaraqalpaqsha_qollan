import type { NextConfig } from "next";
import { STATIC_SECURITY_HEADERS } from "./src/lib/security";

// Cache Components o'chirilgan: sahifalar so'rov vaqtida render qilinadi, API javoblari
// fetch keshida tag'lar bilan saqlanadi (build vaqtida backend kerak emas).
const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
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
