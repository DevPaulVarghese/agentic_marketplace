import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { CopilotKit } from "@copilotkit/react-core";
import "@copilotkit/react-ui/styles.css";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Agentic Marketplace",
  description:
    "Agents that render interactive UI at runtime — no chatboxes, no templates. Powered by Google AI Studio (Gemini), CopilotKit, A2UI, AG-UI, and MCP.",
  keywords: ["generative UI", "AI agents", "CopilotKit", "A2UI", "AG-UI", "MCP", "Gemini"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        {/* CopilotKit provider — wraps the entire app.
            The runtime URL points to our backend agent handler. */}
        <CopilotKit runtimeUrl="/api/copilotkit" showDevConsole={false}>
          {children}
        </CopilotKit>
      </body>
    </html>
  );
}
