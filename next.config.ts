import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
  turbopack: {
    // Pin the workspace root so Turbopack doesn't latch onto an unrelated
    // lockfile higher in the user profile directory on Windows.
    root: path.resolve(__dirname),
  },
  // Keep heavy server-only packages out of webpack bundles — loaded at runtime
  serverExternalPackages: [
    "@copilotkit/runtime",
    "@langchain/core",
    "@langchain/langgraph",
    "@langchain/google-genai",
    "@google/generative-ai",
  ],
  experimental: {},
  async rewrites() {
    return [
      {
        source: "/mcp/:path*",
        destination: `${process.env.MCP_SERVER_URL || "http://localhost:3001"}/:path*`,
      },
      {
        source: "/mcp/shadcn/:path*",
        destination: `${process.env.SHADCN_MCP_URL || "http://localhost:3002"}/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        // Allow iframe embedding for MCP Apps
        source: "/iframe-app.html",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
