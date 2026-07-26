import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./lib/cart-context";

// The real Yeezy site is intentionally undesigned: plain system sans for
// body copy, and a monospace face for UI chrome (size grid, labels,
// price). Inter + IBM Plex Mono are the closest free match.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "YZY FIT",
  description: "3D product configurator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      style={{ colorScheme: "light" }}
      className={`${inter.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-white text-black">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
