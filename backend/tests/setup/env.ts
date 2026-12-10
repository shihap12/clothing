import fs from 'node:fs';
import path from 'node:path';
import { afterAll } from 'vitest';

/** Test environment: separate DB, workspace-local isolated uploads, deterministic limits. */
if (fs.existsSync('.env')) process.loadEnvFile('.env');
process.env.NODE_ENV = 'test';
process.env.LOGIN_MAX_ATTEMPTS = '5';
process.env.MAIL_TRANSPORT = 'console';
process.env.PUBLIC_API_URL = '';
const uploadDir = path.resolve(process.cwd(), 'tests', `.uploads-${process.pid}`);
fs.mkdirSync(uploadDir, { recursive: true });
process.env.UPLOAD_DIR = uploadDir;
afterAll(() => fs.rmSync(uploadDir, { recursive: true, force: true }));
