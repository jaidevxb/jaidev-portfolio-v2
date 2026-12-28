import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "./global.css";

export const viewport: Viewport = { interactiveWidget: "resizes-content" };

export const metadata: Metadata = {
  title: "Jaidev B. — AI & Software Engineer",
  description: "AI engineering from Coimbatore. Explore SignlinkAI, Cascade Sentinel and my work on Agentry, with a little help from Sha.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
