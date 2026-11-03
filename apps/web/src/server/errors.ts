import "server-only";

// Expected failures a service reports to its caller (shown to the user as a message).
// Unexpected errors are left to throw.
export class ServiceError extends Error {
  constructor(
    public readonly code: "not_found" | "forbidden" | "conflict",
    message: string,
  ) {
    super(message);
  }
}

export const notFound = (what = "Trip") => new ServiceError("not_found", `${what} not found.`);
export const forbidden = (message = "You don't have access to do that.") => new ServiceError("forbidden", message);
export const conflict = (message: string) => new ServiceError("conflict", message);
