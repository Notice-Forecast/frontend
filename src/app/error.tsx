"use client";

import { EmptyState, RetryButton } from "@/components/states";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main role="alert" className="flex min-h-dvh flex-col justify-center">
      <EmptyState art="rain" title="화면을 그리다 문제가 생겼어요" action={<RetryButton onRetry={retry} />}>
        잠시 후 다시 시도해 주세요.
      </EmptyState>
    </main>
  );
}
