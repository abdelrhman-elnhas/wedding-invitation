import type { Metadata } from "next";
import { weddingConfig } from "@/lib/weddingConfig";

// Self-hosted fonts (Fontsource) instead of next/font/google — these ship as
// local files in node_modules, so the build never depends on reaching
// Google's font CDN. Weights/styles used across the site are imported below.
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: `${weddingConfig.coupleName} | Wedding Invitation`,
  description: weddingConfig.intro,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
