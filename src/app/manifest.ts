import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "공지예보 (Notice Forecast)",
    short_name: "공지예보",
    description: "나에게 필요한 학교 공지를 놓치지 않도록 알려주는 공지예보",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "ko",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192x192.png?v=2", sizes: "192x192", type: "image/png" },
      { src: "/icon-512x512.png?v=2", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-maskable-512x512.png?v=2",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
