import type { NextConfig } from "next";
const config: NextConfig = {
  async redirects() {
    return ["/properties", "/checkout", "/api/preview/quote"].map((prefix) => ({
      source: prefix + "/deep-creek-cabin",
      destination: prefix + "/bumbly",
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};
export default config;
