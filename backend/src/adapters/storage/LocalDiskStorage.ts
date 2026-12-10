import fs from 'node:fs/promises';
import path from 'node:path';
import type { StorageAdapter } from './StorageAdapter.js';

/** Stores files on the local disk; served read-only under /uploads. */
export class LocalDiskStorage implements StorageAdapter {
  constructor(
    private readonly root: string,
    private readonly baseUrl: string,
  ) {}

  private resolve(key: string): string {
    const full = path.resolve(this.root, key);
    if (!full.startsWith(path.resolve(this.root) + path.sep)) throw new Error('Invalid storage key');
    return full;
  }

  async put(key: string, data: Buffer): Promise<string> {
    const full = this.resolve(key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, data);
    return key;
  }

  get(key: string): Promise<Buffer> {
    return fs.readFile(this.resolve(key));
  }

  async delete(key: string): Promise<void> {
    const file = this.resolve(key);
    for (let attempt = 0; ; attempt++) {
      try {
        await fs.rm(file, { force: true });
        return;
      } catch (err) {
        const code = (err as NodeJS.ErrnoException).code;
        if (process.platform !== 'win32' || (code !== 'EBUSY' && code !== 'EPERM') || attempt >= 4) throw err;
        await new Promise((resolve) => setTimeout(resolve, 50 * (attempt + 1)));
      }
    }
  }

  publicUrl(key: string): string {
    return `${this.baseUrl}/uploads/${key.split(path.sep).join('/')}`;
  }
}
