import type { Metadata, Viewport } from "next";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import TabBar from "@/components/TabBar";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const DESCRIPTION = "놓치기 쉬운 학교 공지, 마감 전에 미리 알려 드려요";

export const metadata: Metadata = {
  metadataBase: new URL("https://notice-forecast.vercel.app"),
  title: { default: "공지예보", template: "%s | 공지예보" },
  description: DESCRIPTION,
  openGraph: { type: "website", siteName: "공지예보", title: "공지예보", description: DESCRIPTION, locale: "ko_KR" },
  applicationName: "공지예보",
  appleWebApp: { capable: true, title: "공지예보", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "48x48" },
      { url: "/icon.svg?v=2", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png?v=2",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full sm:bg-surface-200">
        <div className="relative mx-auto min-h-dvh bg-surface-000 sm:max-w-phone sm:shadow-(--shadow-pop)">
          {children}
          <TabBar />
        </div>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
