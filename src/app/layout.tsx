import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter_Tight } from "next/font/google";
import "./globals.css";
import "./refinements.css";
import "./motion-polish.css";
import "./kinetic.css";
import "./monolith.css";

const inter = Inter_Tight({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Muhammad Fadel Akbar | Backend Developer",
  description: "Muhammad Fadel Akbar's portfolio. Backend development, reliable systems, databases, and scalable architecture.",
  icons: { icon: "/images/avatar-icon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${inter.variable} ${mono.variable}`}><noscript><style>{`.reading-phrase{color:#e8e8e8!important}`}</style></noscript>{children}</body></html>;
}
