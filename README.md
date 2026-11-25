# Notice Forecast Frontend

공지예보(Notice Forecast) 프론트엔드 프로젝트입니다.

## 기술 스택

- Next.js 16 (App Router) / React 19 / TypeScript
- Tailwind CSS v4 (디자인 토큰 → `@theme`)
- Pretendard Variable (`pretendardvariable-dynamic-subset.css`)
- IndexedDB (`idb`) / 캘린더 내보내기 (`ics`)
- 패키지 매니저: **npm 전용** (`package-lock.json`만 사용, pnpm/yarn 잠금 파일 생성 금지)

## 시작하기

```bash
cp .env.example .env.local
npm install
npm run dev
```

| 스크립트                             | 설명                                                            |
| ------------------------------------ | --------------------------------------------------------------- |
| `npm run dev`                        | 개발 서버 (`http://localhost:3000`)                             |
| `npm run build` / `npm start`        | 프로덕션 빌드 / 실행                                            |
| `npm run lint` · `npm run typecheck` | ESLint · 타입 검사                                              |
| `npm run format`                     | Prettier 정리                                                   |
| `npm run tokens`                     | `src/styles/tokens.json` → `src/app/tokens.css` (Tailwind 테마) |
| `npm run icons`                      | `public/icon.svg` → PWA PNG 아이콘                              |

## 주요 규칙

- **저장 규칙**: '북마크' 대신 **'신청 예정'**으로 통일합니다.
- **상태 저장**: `신청 예정(PLANNED)` / `신청 완료(APPLIED)` / `관심 없음(DISMISSED)`은 서버(`PUT /api/v1/devices/me/statuses/{noticeId}`)가 기준입니다. IndexedDB에는 공지 캐시·프로필·기기 ID만 둡니다.
- **접근성**: 칩은 `aria-pressed`, 탭은 `role="tab"` + `aria-selected`, 모든 터치 영역은 최소 `44px`을 유지합니다.
- **PWA**: `src/app/manifest.ts`와 `public/sw.js`로 구성합니다.

## 구조

```
src/
  app/
    page.tsx                # 홈 (/home/[sky] 로 날씨 5종 미리보기)
    onboarding/             # 온보딩 1·2단계
    notices/                # (list) 내 공지·숨긴 공지·관심 없음, [id] 상세, [id]/reading AI 분석 장면
    forecast/               # 예보 상세, backtest 적중 기록
    settings/               # 내 정보·알림
    tokens.css              # 디자인 토큰 (생성 파일, 직접 수정 X)
  components/               # 공통 UI, 하늘 배경(Sky), 날씨 아이콘, 탭 바
  lib/
    api.ts · apiError.ts    # 백엔드 API (/api/v1)
    mockServer.ts           # 서버 준비 전 목업 응답
    db.ts                   # IndexedDB
    profile.ts · plans.ts   # 프로필, 신청 상태 훅
    calendar.ts             # .ics 내보내기
    mock.ts                 # 화면용 임시 데이터
  styles/tokens.json        # 디자인 토큰 원본
  types/
public/sw.js                # 서비스 워커 (캐시·푸시)
```

## 디자인 토큰

- 색은 `bg-surface-100`, `text-ink-muted`, `border-line`처럼, 글자 크기는 `text-display`, `text-headline`, `text-footnote`처럼 토큰 이름 그대로 씁니다. (`bg-000~200`은 `surface-000~200`)
- 테마는 `data-theme` 속성으로 바꿉니다. 기본은 `paper`, 홈은 상황에 따라 `storm`·`caution`·`cloudy`·`clear`·`rainbow`.

## API 목업 모드

- `NEXT_PUBLIC_API_MOCK`이 `false`가 아니면 `src/lib/mockServer.ts`가 응답합니다. 경로·응답·오류 형식은 백엔드 명세와 같고, 데이터는 `localStorage`의 `gongji:mock-server:v2`에 기기 ID별로 저장됩니다.
- 실제 서버를 쓰려면 `.env.local`에 `NEXT_PUBLIC_API_MOCK=false`를 넣습니다. 서버 주소는 `NEXT_PUBLIC_API_URL` (끝에 `/api/v1` 없이).

## PWA 참고

- 서비스 워커는 프로덕션에서만 등록됩니다. 개발 중 테스트는 `.env.local`에 `NEXT_PUBLIC_ENABLE_SW=true`.
- 캐시 전략을 바꾸면 `public/sw.js`의 `VERSION`을 올립니다.
- 설치(홈 화면 추가)는 HTTPS 또는 localhost에서만 동작합니다.
