import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "MMD | جامعه قرآنی سوره لقمان", template: "%s | MMD" },
  description: "فضای فارسی یادگیری، تلاوت و گفت‌وگو پیرامون سوره مبارکه لقمان",
  applicationName: "MMD",
  manifest: "/manifest.webmanifest"
};

export const viewport: Viewport = {
  themeColor: "#0b2b22",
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
