export class ValidationError extends Error {
  readonly issues: string[];

  constructor(message: string, issues: string[] = []) {
    super(message);
    this.name = "ValidationError";
    this.issues = issues;
  }
}

export class RepositoryError extends Error {
  readonly code: "DB_ERROR" | "NOT_FOUND" | "CONFLICT" | "QUOTA_EXCEEDED" | "UNKNOWN";
  override readonly cause?: unknown;

  constructor(message: string, code: RepositoryError["code"] = "DB_ERROR", cause?: unknown) {
    super(message);
    this.name = "RepositoryError";
    this.code = code;
    this.cause = cause;
  }
}

export function normalizeRepositoryError(error: unknown, fallbackMessage: string): RepositoryError {
  if (error instanceof RepositoryError) {
    return error;
  }

  if (error instanceof Error) {
    if (error.name === "QuotaExceededError") {
      return new RepositoryError(
        "Penyimpanan perangkat penuh. Hapus sebagian data atau ekspor backup terlebih dahulu.",
        "QUOTA_EXCEEDED",
        error
      );
    }
    if (error.name === "ConstraintError") {
      return new RepositoryError(
        "Terjadi konflik data unik pada database lokal.",
        "CONFLICT",
        error
      );
    }
    return new RepositoryError(`${fallbackMessage}: ${error.message}`, "DB_ERROR", error);
  }

  return new RepositoryError(fallbackMessage, "UNKNOWN", error);
}
