import path from 'node:path';
import { env } from '../../config/env.js';
import { LocalDiskStorage } from './LocalDiskStorage.js';
import type { StorageAdapter } from './StorageAdapter.js';

export const uploadRoot = path.resolve(process.cwd(), env.UPLOAD_DIR);
export const storage: StorageAdapter = new LocalDiskStorage(uploadRoot, env.PUBLIC_API_URL);
export type { StorageAdapter };
