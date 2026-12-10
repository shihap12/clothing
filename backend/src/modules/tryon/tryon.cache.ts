import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { uploadRoot } from '../../adapters/storage/index.js';

const CACHE_DIR = path.join(uploadRoot, 'tryon-cache');

function cachePath(key: string): string {
  const hash = createHash('sha256').update(key).digest('hex');
  return path.join(CACHE_DIR, `${hash}.jpg`);
}

export const tryonCache = {
  /**
   * variant = اسم المزود + الموديل + الجودة، حتى لا تُقدَّم نتائج قديمة
   * (من OpenAI مثلاً) بعد تغيير المزود أو إعداداته.
   */
  buildKey(mannequinId: string, comboKey: string, variant = ''): string {
    return variant ? `${variant}:${mannequinId}:${comboKey}` : `${mannequinId}:${comboKey}`;
  },

  async get(key: string): Promise<Buffer | null> {
    try {
      return await fs.readFile(cachePath(key));
    } catch {
      return null;
    }
  },

  async set(key: string, image: Buffer): Promise<void> {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(cachePath(key), image);
  },
};