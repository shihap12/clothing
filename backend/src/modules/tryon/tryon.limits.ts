import { createHmac } from 'node:crypto';
import { env } from '../../config/env.js';

const hash = (value: string) => createHmac('sha256', env.JWT_ACCESS_SECRET).update(value).digest('hex');
export const hashVisitor = (visitorId: string) => hash(visitorId);
export const hashIp = (ip: string) => hash(ip);
