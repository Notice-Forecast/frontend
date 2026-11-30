import Link from "next/link";
import { EmptyState, emptyLink } from "@/components/states";

export const metadata = { title: "페이지를 찾을 수 없어요" };

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col justify-center">
      <EmptyState
        art="search"
        title="페이지를 찾을 수 없어요"
        action={
          <Link href="/" className={emptyLink}>
            홈으로 가기
          </Link>
        }
      >
        주소가 바뀌었거나 없어진 페이지예요.
      </EmptyState>
    </main>
  );
}
