import type { Metadata, Viewport } from "next";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import TabBar from "@/components/TabBar";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "공지예보", template: "%s | 공지예보" },
  description: "놓치기 쉬운 공지를 미리 알려주는 AI 공지 예보 서비스",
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
  themeColor: "#2563eb",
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
