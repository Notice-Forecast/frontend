"use client";

import PcHeader from "@/components/PcHeader";
import { EmptyState, RetryButton } from "@/components/states";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="lg:flex lg:min-h-dvh lg:flex-col">
      <PcHeader />
      <main role="alert" className="flex min-h-dvh flex-col lg:min-h-0 lg:flex-1 justify-center">
        <EmptyState
          art="rain"
          title="화면을 그리다 문제가 생겼어요"
          action={<RetryButton onRetry={retry} />}
        >
          잠시 후 다시 시도해 주세요.
        </EmptyState>
      </main>
    </div>
  );
}
