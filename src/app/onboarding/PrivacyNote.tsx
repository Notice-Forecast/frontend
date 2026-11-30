import { List, Lock, User } from "@/components/icons";

const NOTES = [
  [
    List,
    <>
      학과·추가 전공·학년·학적은 맞는 공지를 고르려고 <b className="font-semibold">익명으로</b>{" "}
      서버에 저장해요.
    </>,
  ],
  [
    Lock,
    <>
      평점·기숙사생·유학생 정보는 <b className="font-semibold">이 브라우저에만</b> 저장돼요.
    </>,
  ],
  [User, "이름·학번은 받지 않아요."],
] as const;

export default function PrivacyNote({ wide }: { wide?: boolean }) {
  return (
    <>
      <p
        className={`mx-5 mt-5 flex items-start gap-2.5 rounded-md bg-surface-200 px-4 py-3.5 text-footnote leading-5 ${wide ? "lg:hidden" : ""}`}
      >
        <Lock size={18} className="mt-px flex-none" />
        <span>
          학과·추가 전공·학년·학적은 맞는 공지를 고르려고 익명으로 서버에 저장해요.{" "}
          <strong>평점·유학생 정보와 기숙사 공지 보기 설정은 이 브라우저에만 저장돼요.</strong>{" "}
          이름·학번은 받지 않아요.
        </span>
      </p>
      {wide && (
        <ul className="hidden pt-8 pr-12 [grid-area:aside] lg:block">
          {NOTES.map(([Icon, text], i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 border-b border-line py-2.5 text-[14px] leading-[21px] last:border-0"
            >
              <span className="grid size-7 flex-none place-items-center rounded-lg bg-surface-200 text-ink-muted">
                <Icon size={16} />
              </span>
              <span className="pt-0.5">{text}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
