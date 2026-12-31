import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "colorknit-events-next\\.vercel\\.app" }],
        destination: "https://www.colorknitevents.com/:path*",
        permanent: true,
      },
      {
        source: "/portfolio",
        destination: "/gallery",
        permanent: true,
      },
      {
        source: "/videos",
        destination: "/gallery",
        permanent: true,
      },
      {
        source: "/weddings",
        destination: "/services/weddings",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
