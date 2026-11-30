"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ChipGroup from "@/components/ChipGroup";
import Select from "@/components/Select";
import { Close } from "@/components/icons";
import { Section, Toggle, primaryButton } from "@/components/ui";
import { getDepartments, getDevice, saveSettings } from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { getProfile, saveProfile, toMatchFilter, type Profile } from "@/lib/profile";

const NETWORK_ERROR = "저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.";
const GPA = ["4.0 이상", "3.5 이상", "3.0 이상", "2.5 이상", "2.0 이상", "2.0 미만"];

function Field({
  label,
  hint,
  row,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  row?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const top = row && hint;
  return (
    <div
      className={`border-b border-line py-3 last:border-0 ${
        row
          ? `lg:grid lg:min-h-16 lg:grid-cols-[140px_minmax(0,1fr)] lg:gap-4 lg:py-2.5 lg:last:border-b ${top ? "lg:items-start" : "lg:items-center"}`
          : ""
      } ${className}`}
    >
      <p
        className={`mb-1 flex items-baseline justify-between text-callout font-semibold ${
          row ? `lg:mb-0 lg:block ${top ? "lg:pt-2.75" : ""}` : ""
        }`}
      >
        {label}
        {hint && (
          <span
            className={`text-footnote font-normal text-ink-muted ${row ? "lg:block lg:text-[12px]" : ""}`}
          >
            {hint}
          </span>
        )}
      </p>
      {children}
    </div>
  );
}

const EMPTY: Profile = {
  dept: "",
  extraDepts: [],
  grade: "",
  status: "",
  gpa: null,
  dormNotices: false,
  intl: false,
};

export default function OnboardingForm({
  editing = false,
  wide = false,
  children,
}: {
  editing?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState<Profile | null>();
  const [depts, setDepts] = useState<string[] | null>([]);

  useEffect(() => {
    getProfile().then((p) => {
      if (editing && !p) return router.replace("/onboarding");
      setSaved(p);
    });
    getDepartments()
      .then(setDepts)
      .catch(() => setDepts(null));
  }, [editing, router]);

  if (saved === undefined) return null;
  return (
    <Form saved={saved} editing={editing} wide={wide} depts={depts}>
      {children}
    </Form>
  );
}

function Form({
  saved,
  editing,
  wide,
  depts,
  children,
}: {
  saved: Profile | null;
  editing: boolean;
  wide: boolean;
  depts: string[] | null;
  children: ReactNode;
}) {
  const router = useRouter();
  const pc = (cls: string) => (wide ? cls : "");
  const ed = (cls: string) => (editing ? cls : "");
  const [p, setP] = useState<Profile>({ ...EMPTY, ...saved });
  const pick = (v: string) => (v ? [v] : []);
  const set =
    <K extends keyof Profile>(key: K) =>
    (value: Profile[K]) =>
      setP((s) => ({ ...s, [key]: value }));
  const ready = Boolean(p.dept && p.grade && p.status);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const { alertSettings } = await getDevice();
      await saveSettings({ alertSettings, matchFilter: toMatchFilter(p) });
      await saveProfile(p);
      router.push(editing ? "/settings" : "/onboarding/notify");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : NETWORK_ERROR);
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className={pc("lg:contents")}>
      <div
        className={pc(
          "lg:flex lg:min-h-0 lg:flex-col lg:justify-center lg:overflow-y-auto lg:py-10 lg:pl-12 lg:[grid-area:main]"
        )}
      >
        <div className={pc("lg:max-w-140")}>
          <section
            className={`px-5 pt-3 ${pc("lg:grid lg:grid-cols-[auto_1fr] lg:gap-x-5 lg:p-0")} ${ed("lg:p-0")}`}
          >
            <Field label="학과" row={editing} className={pc("lg:col-span-2")}>
              <Select
                label="학과"
                placeholder={depts?.length ? "학과를 선택해 주세요" : "학과 목록을 불러오는 중…"}
                options={depts ?? []}
                value={p.dept || null}
                onChange={set("dept")}
                className={`mt-1 text-body ${ed("lg:mt-0")}`}
              />
              {depts === null && (
                <p role="alert" className="mt-1 text-footnote text-warning-text">
                  학과 목록을 불러오지 못했어요. 새로고침해 주세요.
                </p>
              )}
            </Field>
            <Field
              label="복수·부·융합전공"
              hint="선택 · 최대 3개"
              row={editing}
              className={pc("lg:col-span-2")}
            >
              <Select
                label="추가 전공 선택"
                placeholder={
                  p.extraDepts.length < 3
                    ? `추가 전공 선택${p.extraDepts.length ? ` (${p.extraDepts.length}/3)` : ""}`
                    : "최대 3개까지 골랐어요 (3/3)"
                }
                options={(depts ?? []).filter((d) => d !== p.dept && !p.extraDepts.includes(d))}
                value={null}
                disabled={p.extraDepts.length >= 3}
                onChange={(d) => set("extraDepts")([...p.extraDepts, d])}
                className={`mt-1 text-body ${ed("lg:mt-0")}`}
              />
              {p.extraDepts.length > 0 && (
                <div
                  role="group"
                  aria-label="고른 추가 전공"
                  className="mt-1 flex flex-wrap gap-x-2"
                >
                  {p.extraDepts.map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed
                      aria-label={`${d} 빼기`}
                      onClick={() => set("extraDepts")(p.extraDepts.filter((x) => x !== d))}
                      className="flex h-tap items-center text-callout"
                    >
                      <span className="flex h-8.5 items-center gap-1 rounded-full border-[1.5px] border-brand bg-brand-soft pr-2.5 pl-3.5 font-bold text-brand-text">
                        {d}
                        <Close size={14} strokeWidth={2.6} />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </Field>
            <Field label="학년" row={editing} className={pc("lg:border-0")}>
              <ChipGroup
                label="학년"
                options={["1학년", "2학년", "3학년", "4학년"]}
                defaultValue={pick(p.grade)}
                onChange={([v = ""]) => set("grade")(v)}
              />
            </Field>
            <Field label="학적" row={editing} className={pc("lg:border-0 lg:border-l lg:pl-5")}>
              <ChipGroup
                label="학적"
                options={["재학", "휴학", "복학 예정"]}
                defaultValue={pick(p.status)}
                onChange={([v = ""]) => set("status")(v)}
              />
            </Field>
          </section>

          <Section
            title="더 정확하게 (선택)"
            desc="입력하지 않으면 해당 조건이 있는 공지는 '조건부'로 보여요."
            className={`${pc("lg:mt-3 lg:rounded-2xl lg:bg-surface-200 lg:p-5")} ${ed("lg:px-0 lg:pt-6")}`}
          >
            <div
              className={`flex items-center justify-between gap-3 border-b border-line py-3.5 text-body ${ed(
                "lg:grid lg:grid-cols-[140px_minmax(0,1fr)] lg:gap-4 lg:text-callout lg:font-semibold"
              )}`}
            >
              직전 학기 평점
              <Select
                label="직전 학기 평점"
                options={GPA}
                rows={3}
                value={p.gpa}
                onChange={set("gpa")}
                className={`w-36 text-callout ${ed("lg:w-50 lg:font-normal")}`}
              />
            </div>
            <Toggle
              label="기숙사 관련 공지 보기"
              desc="끄면 기숙사 공지를 '숨긴 공지'로 옮겨요."
              checked={p.dormNotices}
              onChange={set("dormNotices")}
            />
            <Toggle label="외국인 유학생" checked={p.intl} onChange={set("intl")} />
          </Section>
        </div>
      </div>

      {children}

      <div
        className={`mt-5 border-t border-line px-5 pt-4 pb-7 ${pc(
          "lg:mt-0 lg:flex lg:items-center lg:gap-3 lg:py-3.5 lg:pr-0 lg:pl-12 lg:[grid-area:foot]"
        )} ${ed("lg:mt-6 lg:flex lg:items-center lg:justify-end lg:gap-2.5 lg:px-0 lg:pt-3.5 lg:pb-4.5")}`}
      >
        {error && (
          <p
            role="alert"
            className={`mb-3 text-center text-footnote text-warning-text ${pc("lg:mb-0")} ${ed("lg:mr-auto lg:mb-0")}`}
          >
            {error}
          </p>
        )}
        {wide && (
          <span className="hidden flex-1 text-footnote text-ink-muted lg:block">
            다음 단계에서 알림을 켤 수 있어요.
          </span>
        )}
        {editing && (
          <Link
            href="/settings"
            className="hidden h-12 w-30 items-center justify-center rounded-md border-[1.5px] border-line-strong text-[16px] font-semibold text-ink lg:inline-flex"
          >
            취소
          </Link>
        )}
        <button
          type="submit"
          disabled={!ready || busy}
          className={`${primaryButton} ${pc("lg:w-auto lg:flex-none lg:px-8")} ${ed("lg:h-12 lg:w-30 lg:text-[16px]")}`}
        >
          {busy ? "저장하는 중…" : editing ? "저장" : "다음"}
        </button>
      </div>
    </form>
  );
}
