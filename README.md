# 공지예보 (Frontend)

Next.js 16 (App Router, React 19, TypeScript) · Tailwind CSS v4 · PWA · IndexedDB(idb) / localStorage · ics

## 시작하기

```bash
npm install
cp .env.example .env.local   # 값 채우기
npm run dev                  # http://localhost:3000
```

| 스크립트 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` / `npm start` | 프로덕션 빌드 / 실행 |
| `npm run lint` · `npm run typecheck` | ESLint · 타입 검사 |
| `npm run icons` | `public/icon.svg` → PWA PNG 아이콘 재생성 |
| `npm run tokens` | `src/styles/tokens.json` → `src/app/tokens.css` (Tailwind 테마) 재생성 |

## 구조

```
src/
  app/
    layout.tsx              # 메타데이터·viewport·SW 등록
    tokens.css              # 디자인 토큰 (생성 파일, 직접 수정 X)
    page.tsx                # 홈 (/home/[sky] 로 날씨 5종 미리보기)
    onboarding/             # 온보딩 1·2단계
    notices/                # 공지 목록, [id] 상세, [id]/reading AI 분석 장면
    forecast/               # 예보 상세, backtest 적중 기록
    settings/               # 내 정보·알림
    manifest.ts             # PWA 매니페스트 (/manifest.webmanifest)
    offline/page.tsx        # 오프라인 대체 페이지
  components/               # 공통 UI, 하늘 배경(Sky), 날씨 아이콘, 탭 바
  lib/
    mock.ts                 # 화면 시안용 목업 데이터
    db.ts                   # IndexedDB: 공지 캐시·프로필·기기 ID
    api.ts                  # 서버 API (신청 예정·관심 없음 저장)
    profile.ts · plans.ts   # 프로필, 신청 상태 훅
    calendar.ts             # ics: 마감일 .ics 내보내기
  styles/tokens.json        # 디자인 토큰 원본
  types/
public/sw.js                # 서비스 워커 (캐시·푸시)
```

## 디자인 토큰

- 색은 `bg-surface-100`, `text-ink-muted`, `border-line`처럼, 글자 크기는 `text-display`, `text-headline`, `text-footnote`처럼 토큰 이름 그대로 씁니다. (`bg-000~200`은 `surface-000~200`으로 바뀜)
- 테마는 `data-theme` 속성으로 바꿉니다. 기본은 `paper`이고, 홈은 그날 상황에 따라 `storm`·`caution`·`cloudy`·`clear`·`rainbow` 중 하나가 적용됩니다.

## PWA 참고

- 서비스 워커는 **프로덕션에서만** 등록됩니다. 개발 중 테스트는 `.env.local`에 `NEXT_PUBLIC_ENABLE_SW=true`.
- 캐시 전략을 바꾸면 `public/sw.js`의 `CACHE_VERSION`을 올리세요.
- 설치(홈 화면 추가)는 HTTPS 또는 localhost에서만 동작합니다. 폰 테스트는 `npx next dev --experimental-https` 또는 배포(Vercel) 후 확인.

## API 목업 모드

- 서버가 준비되기 전까지 `NEXT_PUBLIC_API_MOCK`이 `false`가 아니면 `src/lib/mockServer.ts`가 응답해요. 경로(`/api/v1` 기준)·응답·오류 형식은 백엔드 API 명세와 같아요. 타입은 `src/types/api.ts`.
- 목업 데이터는 브라우저 `localStorage`의 `gongji:mock-server`에 기기 ID별로 저장돼요.
- 서버가 나오면 `.env.local`에 `NEXT_PUBLIC_API_MOCK=false`, `NEXT_PUBLIC_API_URL=<서버 주소>`를 넣으면 실제 API로 바뀌어요.
