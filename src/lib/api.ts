import type { ApiErrorResponse, HealthResponse, NoticeStatus } from "@/types";
import { getOrCreateDeviceId, saveNoticeStatusReplica } from "@/lib/db";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(
  /\/$/,
  ""
);

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/**
 * 공통 fetch 유틸 (NEXT_PUBLIC_API_URL 기준, 모든 요청에 X-Device-Id 헤더 포함)
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);

  if (typeof window !== "undefined") {
    const deviceId = await getOrCreateDeviceId();
    headers.set("X-Device-Id", deviceId);
  }

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    let errorBody: Partial<ApiErrorResponse> | null = null;
    try {
      errorBody = (await response.json()) as Partial<ApiErrorResponse>;
    } catch {
      // JSON 파싱 실패 시 기본 오류 메시지 사용
    }

    throw new ApiError(
      errorBody?.status ?? response.status,
      errorBody?.code ?? "HTTP_ERROR",
      errorBody?.message ?? response.statusText
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

/**
 * 백엔드 헬스체크 (초기 CORS 연결 확인용)
 */
export function getHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>("/api/v1/health");
}

/**
 * 공지 상태 저장 (서버가 기준, 성공 시 로컬 IndexedDB에 사본 갱신)
 */
export async function updateNoticeStatus(
  noticeId: string,
  status: NoticeStatus
): Promise<void> {
  await apiFetch<void>(`/api/v1/devices/me/statuses/${encodeURIComponent(noticeId)}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });

  if (typeof window !== "undefined") {
    await saveNoticeStatusReplica(noticeId, status);
  }
}
