export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      const { getEnv } = await import("@/lib/env");
      getEnv();
    } catch (err) {
      console.error("Environment validation failed:", (err as Error).message);
      throw err;
    }
  }
}
