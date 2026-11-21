"use client";

import { useEffect, useState } from "react";
import { getHealth } from "@/lib/api";

export default function HomePage() {
  // TODO: 백엔드 CORS 및 API 연결 확인 완료 후 헬스체크 표시 블록 제거
  const [healthState, setHealthState] = useState<{
    loading: boolean;
    status?: string;
    error?: string;
  }>({ loading: true });

  useEffect(() => {
    let active = true;
    getHealth()
      .then((res) => {
        if (active) {
          setHealthState({ loading: false, status: res.status });
        }
      })
      .catch((err: unknown) => {
        if (active) {
          const message = err instanceof Error ? err.message : "요청 실패";
          setHealthState({ loading: false, error: message });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 px-4 py-10">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          공지예보 (Notice Forecast)
        </h1>
        <p className="text-sm text-neutral-600">
          프론트엔드 초기 세팅 및 백엔드 CORS 연결 확인 화면입니다.
        </p>
      </header>

      <section
        aria-label="백엔드 연결 상태"
        className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm"
      >
        <p className="font-semibold text-neutral-800">GET /api/v1/health</p>
        <div className="mt-2 font-mono text-xs">
          {healthState.loading && <span className="text-neutral-500">확인 중...</span>}
          {!healthState.loading && healthState.status && (
            <span className="text-emerald-700">
              연결 성공: {JSON.stringify({ status: healthState.status })}
            </span>
          )}
          {!healthState.loading && healthState.error && (
            <span className="text-red-600">연결 실패: {healthState.error}</span>
          )}
        </div>
      </section>
    </main>
  );
}
