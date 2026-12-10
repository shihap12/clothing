/** Application error carrying an HTTP status and a stable machine-readable code. */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const badRequest = (message: string, details?: unknown) =>
  new AppError(400, 'BAD_REQUEST', message, details);
export const unauthorized = (message = 'يجب تسجيل الدخول') =>
  new AppError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'ليست لديك صلاحية') => new AppError(403, 'FORBIDDEN', message);
export const notFound = (message = 'غير موجود') => new AppError(404, 'NOT_FOUND', message);
export const conflict = (message: string, details?: unknown) =>
  new AppError(409, 'CONFLICT', message, details);
export const tooMany = (message: string, code = 'RATE_LIMITED') => new AppError(429, code, message);
export const unavailable = (message: string, code = 'UNAVAILABLE') =>
  new AppError(503, code, message);
