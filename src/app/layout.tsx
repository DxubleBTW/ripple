import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";

import { Footer } from "~/app/_components/footer";
import { Navbar } from "~/app/_components/navbar";
import { ClickRipple } from "~/app/_components/ui/click-ripple";
import { MotionProvider } from "~/app/_components/ui/motion-provider";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: "Ripple. Campus peer-help",
  description:
    "Ask for help. Be the help. Earn credits by helping classmates and spend them when you need a hand.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#6b35dc",
};

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${display.variable}`}>
      <body className="text-ink bg-lilac leading-body min-h-dvh font-sans antialiased">
        <a
          href="#main"
          className="focus:bg-ink px-cozy py-tight sr-only z-[60] rounded-full text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <TRPCReactProvider>
          <MotionProvider>
            <Navbar />
            {children}
            <Footer />
            <ClickRipple />
          </MotionProvider>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
