import type { Briefing, ForecastCard, WeekItem } from "@/types/briefing";
import type { BacktestRow } from "@/types/forecast";
import type { Sky } from "./kind";

const DORM = "/notices/1025";

const scholarship: ForecastCard = {
  category: "교내 장학",
  range: "11/24~11/26",
  body: "다음 주 화~목에 공지가 올라올 것 같아요.",
  meta: "근거 2회 · 신뢰도 보통",
  href: "/forecast/1",
};

const career: WeekItem = {
  day: "토",
  kind: "open",
  title: "진로 특강 참가 신청",
  bar: [20, 50],
  due: "D-3",
};
const scholarshipRow: WeekItem = {
  day: "화",
  kind: "forecast",
  title: "교내 장학 신청",
  bar: [60, 40],
  due: "예상",
};
const dormRow: WeekItem = {
  day: "토",
  kind: "new",
  title: "동계 기숙사 입사 신청",
  bar: [0, 62],
  hot: true,
  due: "D-3",
};

export const briefings: Record<Sky, Briefing> = {
  storm: {
    status: "deadline",
    statusCount: 1,
    count: 2,
    summary: "오늘 18:00 마감 · 예보 1",
    alert: {
      kind: "deadline",
      title: "계절학기 수강신청 오늘 18:00 마감",
      body: "마감이 11/16 → 11/18로 연장됐고, 오늘까지예요.",
      meta: "학사지원팀 · 11/15 21:04 수정",
      href: DORM,
    },
    forecast: scholarship,
    week: {
      title: "이번 주 마감",
      items: [
        {
          day: "수",
          kind: "deadline",
          title: "계절학기 수강신청",
          bar: [0, 20],
          hot: true,
          due: "오늘",
        },
        dormRow,
        career,
        scholarshipRow,
      ],
    },
  },
  caution: {
    status: "changed",
    statusCount: 1,
    count: 1,
    summary: "기숙사 제출 서류 추가 · 예보 1",
    alert: {
      kind: "changed",
      title: "동계 기숙사 입사 신청 — 제출 서류 추가",
      body: "제출 서류가 2건 → 3건으로 바뀌었어요. 주민등록등본이 추가됐어요.",
      meta: "생활관운영팀 · 11/18 10:12 수정",
      href: DORM,
    },
    forecast: scholarship,
    week: {
      title: "이번 주 마감",
      items: [{ ...dormRow, kind: "changed" }, career, scholarshipRow],
    },
  },
  cloudy: {
    status: "new",
    statusCount: 1,
    count: 1,
    summary: "나에게 해당되는 공지 · 예보 1",
    alert: {
      kind: "new",
      title: "동계 기숙사 입사 신청 — 해당돼요",
      body: "필요 서류 2건, 마감은 11/21(토) 17:00이에요.",
      meta: "생활관운영팀 · 오늘 게시",
      href: `${DORM}/reading`,
    },
    forecast: scholarship,
    week: { title: "이번 주 마감", items: [dormRow, career, scholarshipRow] },
  },
  clear: {
    status: "prep",
    statusCount: 1,
    count: 1,
    summary: "건강 확인 서류 발급 · 예보 1",
    alert: {
      kind: "prep",
      title: "건강 확인 서류 오늘 발급하기",
      body: "동계 기숙사 마감(11/21)에 맞추려면 오늘 시작하면 여유 있어요. 발급에 하루 걸려요.",
      meta: "동계 기숙사 입사 신청 · 추천 일정",
      href: DORM,
    },
    forecast: scholarship,
    week: {
      title: "이번 주 할 일",
      items: [
        { day: "오늘", kind: "prep", title: "건강 확인 서류 발급", bar: [0, 15], due: "오늘" },
        career,
        scholarshipRow,
      ],
    },
  },
  rainbow: {
    status: "none",
    count: 0,
    summary: "이번 주 신청 3건을 모두 끝냈어요",
    done: [
      { title: "계절학기 수강신청", date: "11/18" },
      { title: "동계 기숙사 입사 신청", date: "11/19" },
      { title: "진로 특강 참가 신청", date: "11/20" },
    ],
    forecast: scholarship,
  },
};

export const backtest: BacktestRow[] = [
  { title: "동계 기숙사 모집", predicted: "11/9~11/15", actual: "11/12", range: [30, 30], hit: 44 },
  { title: "계절학기 수강신청", predicted: "11/2~11/6", actual: "11/4", range: [20, 24], hit: 32 },
  { title: "교내 장학 신청", predicted: "5/25~5/29", actual: "5/26", range: [40, 24], hit: 46 },
  { title: "하계 기숙사 모집", predicted: "5/11~5/17", actual: "5/14", range: [25, 30], hit: 40 },
  {
    title: "교내 근로장학생 모집",
    predicted: "8/18~8/22",
    actual: "8/27",
    range: [20, 24],
    hit: 68,
    lateDays: 5,
  },
];
