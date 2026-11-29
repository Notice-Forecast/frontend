export type Kind =
  "deadline" | "changed" | "new" | "prep" | "open" | "info" | "forecast" | "none";
export type Sky = "storm" | "caution" | "cloudy" | "clear" | "rainbow";

export const KIND_LABEL: Record<Kind, string> = {
  deadline: "마감 임박",
  changed: "공지 변경",
  new: "새 공지",
  prep: "준비 시작",
  open: "신청 중",
  info: "안내",
  forecast: "예보",
  none: "할 일 없음",
};

export const SKY_OF: Partial<Record<Kind, Sky>> = {
  deadline: "storm",
  changed: "caution",
  new: "cloudy",
  prep: "clear",
  none: "rainbow",
};

export const isUrgent = (kind: Kind) => kind === "deadline" || kind === "changed";

export const KIND_TEXT: Partial<Record<Kind, string>> = {
  deadline: "text-warning-text",
  changed: "text-warning-text",
  new: "text-caution-text",
};
