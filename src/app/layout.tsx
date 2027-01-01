import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { Bagel_Fat_One, Onest } from "next/font/google";

import { Navbar } from "~/app/_components/navbar";
import { MotionProvider } from "~/app/_components/ui/motion-provider";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: "Ripple. One favor goes a long way",
  description:
    "Trade help with classmates instead of paying cash, and see how much sooner your student loans end.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#a4c834",
};

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

const bagel = Bagel_Fat_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bagel",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${onest.variable} ${bagel.variable}`}>
      <body className="bg-sky text-water min-h-dvh font-sans antialiased">
        <a
          href="#main"
          className="focus:bg-water focus:text-foam sr-only z-[60] rounded-2xl px-4 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <TRPCReactProvider>
          <MotionProvider>
            <Navbar />
            {children}
          </MotionProvider>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
