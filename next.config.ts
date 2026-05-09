import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Needed for CopilotKit streaming
  },
  // Allow the MCP server to be proxied
  async rewrites() {
    return [
      {
        source: "/mcp/:path*",
        destination: `${process.env.MCP_SERVER_URL || "http://localhost:3001"}/:path*`,
      },
    ];
  },
};

export default nextConfig;
