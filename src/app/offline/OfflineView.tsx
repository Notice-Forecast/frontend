"use client";

import Link from "next/link";
import { EmptyState, RetryButton, emptyLink } from "@/components/states";

export default function OfflineView() {
  return (
    <main role="alert" className="flex min-h-dvh flex-col justify-center">
      <EmptyState
        art="offline"
        title="인터넷에 연결되어 있지 않아요"
        action={
          <div className="flex flex-col items-center">
            <RetryButton onRetry={() => location.reload()} />
            <Link href="/notices" className={emptyLink}>
              신청 예정 공지 보기
            </Link>
          </div>
        }
      >
        연결되면 새 공지를 바로 불러올게요.
        <br />
        신청 예정으로 둔 공지는 지금도 볼 수 있어요.
      </EmptyState>
    </main>
  );
}
