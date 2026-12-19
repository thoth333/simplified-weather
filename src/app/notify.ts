import { registerPlugin } from '@capacitor/core';
import type { Mode } from '../core/simplify';

interface NotifyPlugin {
  /** saves the settings in the app's native side and sets / cancels the daily alarm */
  configure(o: { enabled: boolean; hour: number; minute: number; mode: Mode; dateMode: Mode }): Promise<void>;
  /** asks the OS for the notification permission when needed */
  enable(): Promise<{ granted: boolean }>;
  status(): Promise<{ granted: boolean }>;
  openSettings(): Promise<void>;
}

const Notify = registerPlugin<NotifyPlugin>('Notify');

/** "07:30" -> { hour: 7, minute: 30 } */
export function parseTime(time: string): { hour: number; minute: number } {
  const [h, m] = time.split(':').map(Number);
  return { hour: Number.isFinite(h) ? h! : 7, minute: Number.isFinite(m) ? m! : 0 };
}

export interface NotifyConfig {
  enabled: boolean;
  time: string;
  mode: Mode;
  dateMode: Mode;
}

/** tells the native side the notification settings (no-op in the browser) */
export function configureNotifications(c: NotifyConfig): void {
  Notify.configure({ enabled: c.enabled, ...parseTime(c.time), mode: c.mode, dateMode: c.dateMode }).catch(() => {});
}

/** asks for the permission; false when the user refused. In the browser (no native side) there is nothing to refuse. */
export async function requestNotifications(): Promise<boolean> {
  try {
    return (await Notify.enable()).granted;
  } catch {
    return true;
  }
}

/** whether notifications can be shown now */
export async function notificationsAllowed(): Promise<boolean> {
  try {
    return (await Notify.status()).granted;
  } catch {
    return true;
  }
}

export function openNotificationSettings(): void {
  Notify.openSettings().catch(() => {});
}
