import type { Metadata } from "next";
import { Bricolage_Grotesque, Space_Grotesk } from "next/font/google";
import "./globals.css";

const displayFont = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
});

const bodyFont = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kebab 6,50 - Carte collaborative des kebabs pas chers en France",
  description:
    "Trouve et ajoute les meilleurs kebabs en France a moins de 6,50 euros: carte interactive, avis, notes, filtres geographiques.",
  keywords: [
    "kebab pas cher france",
    "grec moins de 6,50",
    "carte kebab",
    "avis kebab france",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
