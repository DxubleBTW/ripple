import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";

import { Footer } from "~/app/_components/footer";
import { Navbar } from "~/app/_components/navbar";
import { PressRings } from "~/app/_components/ui/press-rings";
import { MotionProvider } from "~/app/_components/ui/motion-provider";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: "Ripple. One favor keeps going",
  description:
    "A free way for classmates to trade help. Help someone, earn credits, and spend them on help from anyone else on campus.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#14131a",
};

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
});

const text = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body className="bg-paper text-ink min-h-dvh font-sans antialiased">
        <a
          href="#main"
          className="focus:bg-ink sr-only z-[60] rounded-[4px] px-4 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:text-white"
        >
          Skip to content
        </a>
        <TRPCReactProvider>
          <MotionProvider>
            <Navbar />
            {children}
            <Footer />
            <PressRings />
          </MotionProvider>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
