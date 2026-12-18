import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./mmd-theme.css";

export const metadata: Metadata = {
  title: { default: "MMD | فضای قرآنی", template: "%s | MMD" },
  description: "فضای فارسی یادگیری، تلاوت و گفت‌وگو پیرامون سوره مبارکه لقمان",
  applicationName: "MMD",
};

export const viewport: Viewport = {
  themeColor: "#174b3e",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
