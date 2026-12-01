import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { FirebaseAuthProvider } from "@/components/firebase-auth";
import { CatalogueProvider } from "@/components/catalogue-provider";
import { CartProvider, SiteChrome } from "@/components/storefront";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "8G Mart — Thoughtful finds for everyday living",
  description: "A considered edit of home, kitchen, beauty and imported products for life in Nigeria.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><FirebaseAuthProvider><CatalogueProvider><CartProvider><SiteChrome>{children}</SiteChrome></CartProvider></CatalogueProvider></FirebaseAuthProvider></body>
    </html>
  );
}
