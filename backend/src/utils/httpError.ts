export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export function createHttpError(message: string, status: number, details?: unknown): HttpError {
  return new HttpError(message, status, details);
}
