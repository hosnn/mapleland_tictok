import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "메랜틱톡",
  description: "메이플랜드 버프 타이머",
  openGraph: {
    title: "메랜틱톡",
    description: "메이플랜드 버프 타이머를 사용하여 게임을 더 효율적으로 즐기세요",
    url: "https://mapleland-tictok.vercel.app",
    siteName: "메랜틱톡",
    images: [
      {
        url: "/tictok.gif",
        width: 1200,
        height: 630,
        alt: "메랜틱톡",
      },
    ],
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "메랜틱톡",
    description: "메이플랜드 버프 타이머를 사용하여 게임을 더 효율적으로 즐기세요",
    images: ["/tictok.gif"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
