"use client";

import { useEffect, useState } from "react";
import ChipGroup from "@/components/ChipGroup";
import { Spinner } from "@/components/states";
import { Section, Toggle } from "@/components/ui";
import { getDevice, saveSettings } from "@/lib/api";
import { getMeta, setMeta } from "@/lib/db";
import { getProfile, toMatchFilter } from "@/lib/profile";
import { disablePush, enablePush } from "@/lib/push";
import type { AlertSettings as Alerts, Device } from "@/types/api";

const ALERTS: { key: keyof Alerts; label: string; desc: string }[] = [
  { key: "deadline", label: "마감 임박", desc: "신청 예정 공지 · 마감 24시간 전" },
  { key: "noticeChanged", label: "공지 변경", desc: "신청 예정 공지의 일정·자격 변경" },
  { key: "newNotice", label: "새 공지", desc: "해당 공지가 올라오면 1번" },
  { key: "prepStart", label: "준비 시작", desc: "신청 예정 공지의 추천 시작일" },
];
const TIMES = ["오전 8시", "낮 12시", "오후 6시"];

function Note({ label, desc, value }: { label: string; desc: string; value: string }) {
  return (
    <div className="flex min-h-15 items-center justify-between border-b border-line last:border-0">
      <span>
        <span className="block text-body">{label}</span>
        <span className="mt-0.5 block text-footnote text-ink-muted">{desc}</span>
      </span>
      <span className="text-label text-ink-muted">{value}</span>
    </div>
  );
}

const Alert = ({ children }: { children: string }) => (
  <p role="alert" className="mt-2 text-footnote leading-5 text-warning-text">
    {children}
  </p>
);

export default function AlertSettings() {
  const [device, setDevice] = useState<Device>();
  const [push, setPush] = useState(false);
  const [time, setTime] = useState<string>();
  const [error, setError] = useState<string>();
  const [pushError, setPushError] = useState<string>();

  useEffect(() => {
    getDevice()
      .then((d) => {
        setDevice(d);
        setPush(d.pushSubscribed);
      })
      .catch(() => setError("설정을 불러오지 못했어요. 잠시 후 다시 열어 주세요."));
    getMeta("briefingTime").then((t) => setTime(t ?? TIMES[0]));
  }, []);

  const setAlert = (key: keyof Alerts, on: boolean) =>
    setDevice((d) => d && { ...d, alertSettings: { ...d.alertSettings, [key]: on } });

  const changeAlert = async (key: keyof Alerts, on: boolean) => {
    if (!device) return;
    setAlert(key, on);
    setError(undefined);
    try {
      const profile = await getProfile();
      const matchFilter = device.matchFilter ?? (profile && toMatchFilter(profile));
      if (!matchFilter) throw new Error("no profile");
      await saveSettings({ alertSettings: { ...device.alertSettings, [key]: on }, matchFilter });
    } catch {
      setAlert(key, !on);
      setError("알림 설정을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  };

  const changePush = async (on: boolean) => {
    setPush(on);
    setPushError(undefined);
    try {
      if (!on) return await disablePush();
      const result = await enablePush();
      if (result === "subscribed" || result === "granted") return;
      setPush(false);
      setPushError(
        result === "denied"
          ? "알림이 꺼져 있어요. 브라우저 설정에서 공지예보 알림을 허용해 주세요."
          : "이 브라우저에서는 알림을 받을 수 없어요. 아이폰은 홈 화면에 추가한 공지예보에서 켜 주세요."
      );
    } catch {
      setPush(!on);
      setPushError("알림 설정을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  };

  if (!device || !time)
    return (
      <div className="px-5 pt-7">
        {error ? <Alert>{error}</Alert> : <Spinner label="설정을 불러오고 있어요" compact />}
      </div>
    );

  return (
    <>
      <Section title="즉시 알림" desc="신청 예정으로 둔 공지만 계속 알려드려요.">
        {ALERTS.map(({ key, label, desc }) => (
          <Toggle
            key={key}
            label={label}
            desc={desc}
            checked={device.alertSettings[key]}
            onChange={(on) => changeAlert(key, on)}
          />
        ))}
        <Note label="예보" desc="예보 탭에서 구독한 공지가 올라오면 바로" value="예보 구독" />
        <Note label="참고" desc="조건부·관심 영역 공지" value="공지 목록에만" />
        {error && <Alert>{error}</Alert>}
      </Section>

      <Section title="받는 방법">
        <Toggle label="웹 푸시" desc="이 기기에서 받기" checked={push} onChange={changePush} />
        <Toggle label="이메일" desc="본선 이후 제공 예정" disabled />
        {pushError && <Alert>{pushError}</Alert>}
      </Section>

      <Section title="홈 브리핑 시각">
        <ChipGroup
          label="브리핑 시각"
          options={TIMES}
          defaultValue={[time]}
          required
          onChange={([t]) => setMeta("briefingTime", t)}
        />
      </Section>
    </>
  );
}
