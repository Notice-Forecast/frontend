import { useEffect, useState } from "react";
import type { EnrollmentStatus, MatchFilter } from "@/types/api";
import { getMeta, setMeta } from "./db";

export interface Profile {
  dept: string;
  extraDepts: string[];
  grade: string;
  status: string;
  gpa: string | null;
  dormNotices: boolean;
  intl: boolean;
}

export const getProfile = async (): Promise<Profile | null> => {
  const saved = (await getMeta("profile")) as (Partial<Profile> & Pick<Profile, "dept">) | undefined;
  if (!saved) return null;
  const { dept, extraDepts = [], grade = "", status = "", gpa = null, intl = false } = saved;
  return { dept, extraDepts, grade, status, gpa, intl, dormNotices: saved.dormNotices ?? true };
};
export const saveProfile = (p: Profile) => setMeta("profile", p);

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>();

  useEffect(() => {
    getProfile().then(setProfile);
  }, []);

  return profile;
}

const ENROLLMENT: Record<string, EnrollmentStatus> = {
  재학: "ENROLLED",
  휴학: "LEAVE",
  "복학 예정": "RETURNING",
};

export const toMatchFilter = (p: Profile): MatchFilter => ({
  department: p.dept,
  extraDepartments: p.extraDepts,
  grade: parseInt(p.grade, 10),
  enrollmentStatus: ENROLLMENT[p.status],
});
