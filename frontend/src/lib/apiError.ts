export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const errorMessage = (err: unknown, fallback = 'حدث خطأ غير متوقع') =>
  err instanceof ApiError ? err.message : fallback;
