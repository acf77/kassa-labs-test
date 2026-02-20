import type { Metadata } from "next";
import "./globals.css";
import { ApiKeyProvider } from "../lib/ApiKeyContext";

export const metadata: Metadata = {
  title: "Kassa Labs — Furniture Search",
  description: "Upload a furniture photo to find similar products",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <ApiKeyProvider>{children}</ApiKeyProvider>
      </body>
    </html>
  );
}
