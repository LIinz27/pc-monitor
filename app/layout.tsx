import type { Metadata } from "next";
import { Fira_Code, Fira_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/ui/AppShell";

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const firaSans = Fira_Sans({
  variable: "--font-fira-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "LIinz-PC Monitor",
  description: "Windows PC & WSL2 System Monitoring Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${firaCode.variable} ${firaSans.variable}`}>
      <body
        style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}
        className="min-h-screen font-[--font-fira-sans]"
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
