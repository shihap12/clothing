import fs from 'node:fs';
import path from 'node:path';
import type { Express } from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import { logger } from './core/logger.js';

/** Serves Swagger UI for /docs/openapi.yaml in development only. */
export function mountApiDocs(app: Express) {
  const file = path.resolve(process.cwd(), '../docs/openapi.yaml');
  if (!fs.existsSync(file)) return;
  try {
    const spec = YAML.parse(fs.readFileSync(file, 'utf8'));
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec));
  } catch (err) {
    logger.warn({ err }, 'failed to load OpenAPI document');
  }
}
