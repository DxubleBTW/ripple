import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { Geist } from "next/font/google";

import { Navbar } from "~/app/_components/navbar";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: "Ripple",
  description:
    "Campus peer-help. Earn credits by helping, spend them to get help.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#7c3aed",
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="min-h-screen bg-purple-50/40 font-sans text-gray-900 antialiased">
        <TRPCReactProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10">
            {children}
          </main>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
