import type { AlertSettings, Device } from "@/types/api";
import { getDevice, saveSettings } from "./api";
import { getProfile, toMatchFilter } from "./profile";

export const allAlerts = (settings: AlertSettings, on: boolean) =>
  Object.fromEntries(Object.keys(settings).map((key) => [key, on])) as unknown as AlertSettings;

export async function setAllAlerts(on: boolean, device?: Device) {
  const current = device ?? (await getDevice());
  const profile = await getProfile();
  const matchFilter = current.matchFilter ?? (profile && toMatchFilter(profile));
  if (!matchFilter) throw new Error("no profile");
  return saveSettings({ alertSettings: allAlerts(current.alertSettings, on), matchFilter });
}
