"use client";

import { useEffect, useState } from "react";
import { Spinner } from "@/components/states";
import { Section, Toggle } from "@/components/ui";
import { getDevice, saveSettings } from "@/lib/api";
import { getProfile, toMatchFilter } from "@/lib/profile";
import { allAlerts, setAllAlerts } from "@/lib/alerts";
import { disablePush, enablePush } from "@/lib/push";
import type { AlertSettings as Alerts, Device } from "@/types/api";

const ALERTS: { key: keyof Alerts; label: string; desc: string }[] = [
  { key: "deadline", label: "마감 임박", desc: "신청 예정 공지 · 마감 24시간 전" },
  { key: "noticeChanged", label: "공지 변경", desc: "신청 예정 공지의 일정·자격 변경" },
  { key: "newNotice", label: "새 신청 공지", desc: "나에게 맞는 신청 공지가 올라오면 1번" },
  { key: "infoNotice", label: "새 안내 공지", desc: "학생 대상 안내 공지가 올라오면 1번" },
  { key: "prepStart", label: "준비 시작", desc: "신청 예정 공지의 추천 시작일" },
  { key: "seriesPosted", label: "예보 알림", desc: "예보 탭에서 받아 둔 공지가 올라오면 바로" },
];

const Alert = ({ children }: { children: string }) => (
  <p role="alert" className="mt-2 text-footnote leading-5 text-warning-text">
    {children}
  </p>
);

export default function AlertSettings() {
  const [device, setDevice] = useState<Device>();
  const [push, setPush] = useState(false);
  const [error, setError] = useState<string>();
  const [pushError, setPushError] = useState<string>();

  useEffect(() => {
    getDevice()
      .then((d) => {
        setDevice(d);
        setPush(d.pushSubscribed);
      })
      .catch(() => setError("설정을 불러오지 못했어요. 잠시 후 다시 열어 주세요."));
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

  const applyAll = async (on: boolean) => {
    if (!device) return;
    setDevice({ ...device, alertSettings: allAlerts(device.alertSettings, on) });
    await setAllAlerts(on, device).catch(() =>
      setError("알림 설정을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.")
    );
  };

  const changePush = async (on: boolean) => {
    setPush(on);
    setPushError(undefined);
    try {
      if (!on) {
        await disablePush();
        return await applyAll(false);
      }
      const result = await enablePush();
      if (result === "subscribed" || result === "granted") return await applyAll(true);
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

  if (!device)
    return (
      <div className="px-5 pt-7">
        {error ? <Alert>{error}</Alert> : <Spinner label="설정을 불러오고 있어요" compact />}
      </div>
    );

  return (
    <Section title="알림" desc="신청 예정으로 둔 공지만 계속 알려드려요.">
      <Toggle
        label="전체 알림"
        desc={push ? "이 기기에서 받기" : "켜면 아래 알림을 하나씩 고를 수 있어요"}
        checked={push}
        onChange={changePush}
      />
      {pushError && <Alert>{pushError}</Alert>}
      {ALERTS.filter(({ key }) => device.alertSettings[key] !== undefined).map(
        ({ key, label, desc }) => (
          <Toggle
            key={key}
            label={label}
            desc={desc}
            checked={device.alertSettings[key]}
            disabled={!push}
            onChange={(on) => changeAlert(key, on)}
          />
        )
      )}
      {error && <Alert>{error}</Alert>}
    </Section>
  );
}
