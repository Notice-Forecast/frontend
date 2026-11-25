import { useEffect, useState } from "react";
import type { EnrollmentStatus, MatchFilter } from "@/types/api";
import { getMeta, setMeta } from "./db";

export interface Profile {
  dept: string;
  extraDepts: string[];
  grade: string;
  status: string;
  interests: string[];
  gpa: string | null;
  dorm: boolean;
  intl: boolean;
}

export const getProfile = async () => (await getMeta("profile")) ?? null;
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
