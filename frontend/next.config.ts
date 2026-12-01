import type { NextConfig } from "next";

// Cache Components o'chirilgan: sahifalar so'rov vaqtida render qilinadi, API javoblari
// fetch keshida tag'lar bilan saqlanadi (build vaqtida backend kerak emas).
const nextConfig: NextConfig = {
  output: "standalone",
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
