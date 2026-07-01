import type { Metadata } from "next";
import { Bebas_Neue, IBM_Plex_Mono, Work_Sans } from "next/font/google";
import "./globals.css";

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas-neue",
  subsets: ["latin"],
  weight: "400",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Vintage Photobooth | Cinematic Film Strip Experience",
  description: "A premium client-side vintage photobooth inspired by old film booths. Capture, print, and share elegant photo strips.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${ibmPlexMono.variable} ${workSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-theme-bg text-theme-text-light flex flex-col font-sans select-none">
        {children}
      </body>
    </html>
  );
}
