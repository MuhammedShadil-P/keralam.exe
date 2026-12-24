import type { SavedGameDataV2 } from '../types/game';

/**
 * Converts a configured WebSocket server URL (ws:// or wss://) into its HTTP origin URL
 * so cloud saves use the same server endpoint.
 */
export function deriveCloudSaveHttpUrl(wsUrl: string, slotId = 'default'): string {
  const cleanSlot = encodeURIComponent(slotId.replace(/[^\w-]/g, '').slice(0, 32) || 'default');
  try {
    const parsed = new URL(wsUrl.trim());
    const protocol = parsed.protocol === 'wss:' ? 'https:' : 'http:';
    return `${protocol}//${parsed.host}/api/cloud-save?slot=${cleanSlot}`;
  } catch {
    return `http://localhost:8787/api/cloud-save?slot=${cleanSlot}`;
  }
}

export async function uploadCloudSave(
  wsUrl: string,
  saveData: SavedGameDataV2,
  slotId = 'default',
): Promise<{ ok: true; savedAt: string } | { ok: false; error: string }> {
  const url = deriveCloudSaveHttpUrl(wsUrl, slotId);
  try {
    const res = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(saveData),
    });
    const json = (await res.json()) as { ok?: boolean; savedAt?: string; error?: string };
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.error ?? `HTTP ${res.status}` };
    }
    return { ok: true, savedAt: json.savedAt ?? new Date().toISOString() };
  } catch {
    return { ok: false, error: 'Cloud server unreachable (run npm run server for sync).' };
  }
}

export async function downloadCloudSave(
  wsUrl: string,
  slotId = 'default',
): Promise<{ ok: true; rawJson: string } | { ok: false; error: string }> {
  const url = deriveCloudSaveHttpUrl(wsUrl, slotId);
  try {
    const res = await fetch(url, { method: 'GET' });
    const json = (await res.json()) as { ok?: boolean; payload?: unknown; error?: string };
    if (!res.ok || !json.ok || !json.payload) {
      return { ok: false, error: json.error ?? `HTTP ${res.status}` };
    }
    return { ok: true, rawJson: JSON.stringify(json.payload) };
  } catch {
    return { ok: false, error: 'Cloud server unreachable (run npm run server for sync).' };
  }
}
