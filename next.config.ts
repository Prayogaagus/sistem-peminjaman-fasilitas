import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Auth Server Actions receive passwords in FormData.
  logging: { serverFunctions: false },
  experimental: {
    agentFeedback: true,
    // The facility form accepts a 2 MiB image plus the rest of the form.
    serverActions: { bodySizeLimit: "3mb" },
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
};

export default nextConfig;
