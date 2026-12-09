import type { Metadata } from "next";
import Header from "@/components/Header";
import SampleBanner from "@/components/SampleBanner";
import "./globals.css";

export const metadata: Metadata = {
  title: "시공사 시공능력·신용등급 대시보드",
  description: "시공능력평가 상위 100개사의 순위·평가액·신용등급 (샘플 데이터)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="antialiased">
        <Header />
        <SampleBanner />
        <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
