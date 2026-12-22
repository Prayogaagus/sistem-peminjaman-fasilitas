import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Auth Server Actions receive passwords in FormData.
  logging: { serverFunctions: false },
  experimental: {
    agentFeedback: true,
    // Cover and up to ten additional 2 MiB images, plus form data.
    serverActions: { bodySizeLimit: "24mb" },
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
};

export default nextConfig;
