import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // stare adresy z poprzedniej strony (Google ma je w indeksie)
  async redirects() {
    return [
      { source: "/uslugi", destination: "/oferta", permanent: true },
      { source: "/uslugi/:slug", destination: "/oferta/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
