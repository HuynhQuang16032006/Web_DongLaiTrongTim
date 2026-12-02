import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import FloatingContact from "@/components/FloatingContact";
import { Toaster } from "sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "vietnamese"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined) ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Đọng Lại Trong Tim | Show Âm Nhạc Gây Quỹ",
  description:
    "Show âm nhạc acoustic Đọng Lại Trong Tim 2027 - 17h30 Thứ Bảy, 09/01/2027 tại Nhà hàng hoa viên Đệ Nhất. Nơi âm nhạc vang lên, tình yêu thương lan tỏa.",
  openGraph: {
    title: "Đọng Lại Trong Tim 2027 | Show Âm Nhạc Gây Quỹ",
    description:
      "17h30 Thứ Bảy, 09/01/2027 tại Nhà hàng hoa viên Đệ Nhất (21 Hoàng Việt, P. Tân Sơn Nhất, TP. HCM). Nơi âm nhạc vang lên, tình yêu thương lan tỏa.",
    siteName: "Đọng Lại Trong Tim - Đọng Band",
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Đọng Lại Trong Tim 2027 | Show Âm Nhạc Gây Quỹ",
    description:
      "17h30 Thứ Bảy, 09/01/2027 tại Nhà hàng hoa viên Đệ Nhất. Đặt vé ngay cùng Đọng Band!",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body
        className={`${inter.variable} ${playfair.variable} font-sans antialiased bg-warm-cream text-warm-dark min-h-screen flex flex-col`}
      >
        <Toaster richColors position="top-center" />
        {children}
        <FloatingContact />
      </body>
    </html>
  );
}
