function safeStringify(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }
  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message?: unknown }).message ?? "Unknown error");
  }
  return "Unknown error";
}

export function logError(context: string, error: unknown): void {
  console.error(`[${context}]`, safeStringify(error));
}

export function logWarn(context: string, message: string): void {
  console.warn(`[${context}]`, message);
}
