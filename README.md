# Notice Forecast Frontend

공지예보(Notice Forecast) 프론트엔드 프로젝트입니다.

## 기술 스택
- Next.js 16 (App Router) / React 19 / TypeScript
- Tailwind CSS v4
- Pretendard Variable (`pretendardvariable-dynamic-subset.css`)
- IndexedDB (`idb`) / 캘린더 내보내기 (`ics`)
- 패키지 매니저: **npm 전용** (`package-lock.json`만 사용, pnpm/yarn 잠금 파일 생성 금지)

## 시작하기

```bash
cp .env.example .env.local
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`에 접속해 백엔드 `GET /api/v1/health` 연결 상태를 확인할 수 있습니다.

## 주요 규칙
- **저장 규칙**: '북마크' 대신 **'신청 예정'**으로 통일합니다.
- **상태 저장**: `신청 예정(PLANNED)` / `신청 완료(APPLIED)` / `관심 없음(DISMISSED)`은 서버(`PUT /api/v1/devices/me/statuses/{noticeId}`)가 기준이며, 로컬 IndexedDB에는 사본만 유지합니다.
- **접근성**: 칩은 `aria-pressed`, 탭은 `role="tab"` + `aria-selected`, 모든 터치 영역은 최소 `44px`을 유지합니다.
- **PWA**: `src/app/manifest.ts`와 `public/sw.js`로 기본 뼈대를 구성합니다.
