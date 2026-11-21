/**
 * 추후 백엔드 OpenAPI 스펙 기반으로 `openapi-typescript`를 사용해 타입을 자동 생성할 예정입니다.
 */

/**
 * 공지 상태 (서버 기준: '북마크' 대신 '신청 예정'으로 통일)
 * - PLANNED: 신청 예정
 * - APPLIED: 신청 완료
 * - DISMISSED: 관심 없음
 */
export type NoticeStatus = "PLANNED" | "APPLIED" | "DISMISSED";

export interface UserProfile {
  department: string; // 학과
  grade: number; // 학년
  enrollmentStatus: string; // 학적 (재학, 휴학 등)
  interests: string[]; // 관심 영역
}

export interface DeviceMeta {
  deviceId: string;
  recoveryCode?: string;
}

export interface NoticeSummary {
  id: string;
  title: string;
  url?: string;
  deadline?: string;
  updatedAt: string;
  [key: string]: unknown;
}

export interface HealthResponse {
  status: string;
}

export interface ApiErrorResponse {
  status: number;
  code: string;
  message: string;
}
