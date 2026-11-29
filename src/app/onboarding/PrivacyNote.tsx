import { Lock } from "@/components/icons";

export default function PrivacyNote() {
  return (
    <p className="mx-5 mt-5 flex items-start gap-2.5 rounded-md bg-surface-200 px-4 py-3.5 text-footnote leading-5">
      <Lock size={18} className="mt-px flex-none" />
      <span>
        학과·추가 전공·학년·학적은 맞는 공지를 고르려고 익명으로 서버에 저장해요.{" "}
        <strong>평점·유학생 정보와 기숙사 공지 보기 설정은 이 브라우저에만 저장돼요.</strong> 이름·학번은 받지
        않아요.
      </span>
    </p>
  );
}
