import "@/styles/globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "I Have It",
  description: "Check whether a new garment belongs in your wardrobe.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
