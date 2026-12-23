import type { Metadata } from "next";
import { FirebaseAuthProvider } from "@/components/firebase-auth";
import { CatalogueProvider } from "@/components/catalogue-provider";
import { CartProvider, SiteChrome } from "@/components/storefront";
import "./globals.css";

export const metadata: Metadata = {
  title: "8G Mart — Thoughtful finds for everyday living",
  description: "A considered edit of home, kitchen, beauty and imported products for life in Nigeria.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col"><FirebaseAuthProvider><CatalogueProvider><CartProvider><SiteChrome>{children}</SiteChrome></CartProvider></CatalogueProvider></FirebaseAuthProvider></body>
    </html>
  );
}
