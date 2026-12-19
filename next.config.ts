import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Auth Server Actions receive passwords in FormData.
  logging: { serverFunctions: false },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
};

export default nextConfig;
