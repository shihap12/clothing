import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { badRequest } from '../core/errors.js';

interface Schemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

/** Validates request parts with Zod and stores the parsed values on `req.valid`. */
export const validate =
  (schemas: Schemas) => (req: Request, _res: Response, next: NextFunction) => {
    req.valid = {};
    for (const part of ['params', 'query', 'body'] as const) {
      const schema = schemas[part];
      if (!schema) continue;
      const result = schema.safeParse(req[part] ?? {});
      if (!result.success) {
        return next(
          badRequest(
            'البيانات المدخلة غير صحيحة',
            result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
          ),
        );
      }
      req.valid[part] = result.data;
    }
    next();
  };

/** Typed accessors for validated inputs. */
export const bodyOf = <T>(req: Request) => req.valid?.body as T;
export const queryOf = <T>(req: Request) => req.valid?.query as T;
export const paramsOf = <T>(req: Request) => req.valid?.params as T;
