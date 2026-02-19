import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CommPilot – AI dla sprzedaży B2B",
  description:
    "Platforma AI wspierająca Business Development Managerów, Lead Generation i Lead Nurturing w skutecznej komunikacji z klientami.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
