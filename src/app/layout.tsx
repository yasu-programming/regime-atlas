import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "世界体制マップ",
  description: "1917年から2026年までの歴史的国境と各国・地域の体制変遷を表示します。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
