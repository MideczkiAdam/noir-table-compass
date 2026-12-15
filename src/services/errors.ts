export type ServiceErrorCode =
  | "INVALID_CREDENTIALS"
  | "EMAIL_TAKEN"
  | "UNAUTHORIZED"
  | "TABLE_TAKEN"
  | "NOT_FOUND"
  | "VALIDATION"
  | "NETWORK"
  | "UNKNOWN";

/**
 * The one error type the UI knows about. Both the mock services and the
 * real API client throw it, so pages never look at HTTP status codes.
 */
export class ServiceError extends Error {
  readonly code: ServiceErrorCode;

  constructor(code: ServiceErrorCode, message: string) {
    super(message);
    this.name = "ServiceError";
    this.code = code;
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ServiceError) return error.message;
  return "Váratlan hiba történt. Kérjük, próbálja újra.";
}
