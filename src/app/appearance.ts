import { registerPlugin } from '@capacitor/core';

const Appearance = registerPlugin<{ set(o: { dark: boolean }): Promise<void> }>('Appearance');

/** tells the native window to paint its bars and background like the page (no-op in the browser) */
export function setNativeTheme(dark: boolean): void {
  Appearance.set({ dark }).catch(() => {});
}
