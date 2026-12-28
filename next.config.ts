import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // przykladowe zdjecia produktow (Unsplash) - do testow, przed sprzedaza zdjecia wlasne w public/
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-*" }],
  },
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
