import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/sse",
        destination: "http://127.0.0.1:3001/sse",
      },
      {
        source: "/messages",
        destination: "http://127.0.0.1:3001/messages",
      },
    ];
  },
};

export default nextConfig;
