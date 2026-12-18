import { registerPlugin } from '@capacitor/core';
import type { Mode } from '../core/simplify';

interface WidgetBridgePlugin {
  sync(options: { mode: Mode; fractionUnit: boolean; name: string; latitude: number; longitude: number }): Promise<void>;
}

const WidgetBridge = registerPlugin<WidgetBridgePlugin>('WidgetBridge');

/** Hands the settings and the current place to the native widgets (no-op in the browser). */
export function syncWidgets(options: Parameters<WidgetBridgePlugin['sync']>[0]): void {
  WidgetBridge.sync(options).catch(() => undefined);
}
