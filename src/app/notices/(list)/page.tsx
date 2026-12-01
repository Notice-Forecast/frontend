import { Suspense } from "react";
import { Spinner } from "@/components/states";
import MyNotices from "./MyNotices";

export const metadata = { title: "공지" };

export default function NoticesPage() {
  return (
    <Suspense fallback={<Spinner label="공지를 불러오고 있어요" />}>
      <MyNotices />
    </Suspense>
  );
}
