import { DEFAULT_SETTINGS, PUBLIC_KEYS, type StoreSettings } from './settings.defaults.js';
import type { SettingsUpdate } from './settings.schemas.js';
import { settingsRepo } from './settings.repository.js';

let cache: { value: StoreSettings; at: number } | null = null;
const TTL_MS = 5_000;

export const settingsService = {
  async get(): Promise<StoreSettings> {
    if (cache && Date.now() - cache.at < TTL_MS) return cache.value;
    const stored = await settingsRepo.all();
    const value = { ...DEFAULT_SETTINGS, ...stored } as StoreSettings;
    cache = { value, at: Date.now() };
    return value;
  },
  async getPublic(): Promise<Partial<StoreSettings>> {
    const s = await this.get();
    return Object.fromEntries(PUBLIC_KEYS.map((k) => [k, s[k]]));
  },
  async update(values: SettingsUpdate): Promise<StoreSettings> {
    await settingsRepo.upsertMany(values);
    cache = null;
    return this.get();
  },
  invalidate() {
    cache = null;
  },
};
