import type { Metadata } from "next";
import { IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { TooltipProvider } from "@/components/ui/tooltip";

import "./globals.css";
import "../styles/theme.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono" });

const clerkAppearance = {
  variables: {
    borderRadius: "0.5rem",
    colorBackground: "var(--color-card)",
    colorBorder: "var(--color-border)",
    colorForeground: "var(--color-foreground)",
    colorInput: "var(--color-background)",
    colorInputForeground: "var(--color-foreground)",
    colorMuted: "var(--color-muted)",
    colorMutedForeground: "var(--color-muted-foreground)",
    colorNeutral: "var(--color-foreground)",
    colorPrimary: "var(--color-primary)",
    colorPrimaryForeground: "var(--color-primary-foreground)",
    colorRing: "var(--color-ring)",
    fontFamily: "inherit",
  },
};

export const metadata: Metadata = {
  title: "OrthoAssist",
  description: "X-ray triage and draft reports for orthopedic care",
  icons: {
    icon: [{ type: "image/png", url: "/ortho_icon_s.png" }],
    shortcut: "/ortho_icon_s.png",
    apple: "/ortho_icon_s.png",
  },
};

const themeScript = `
(() => {
  try {
    const storageKey = "orthoassist-theme";
    const persisted = window.localStorage.getItem(storageKey);
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const mode =
      persisted === "dark" || persisted === "light"
        ? persisted
        : systemDark
          ? "dark"
          : "light";
    const root = document.documentElement;
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode === "dark" ? "dark" : "light";
  } catch (_) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider appearance={clerkAppearance}>
      <html className={`${sans.variable} ${mono.variable}`} lang="en" suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        </head>
        <body>
          <TooltipProvider delayDuration={120}>
            <div>{children}</div>
          </TooltipProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
