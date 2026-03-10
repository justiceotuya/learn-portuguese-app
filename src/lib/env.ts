import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_TTS_MODEL: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  ADMIN_API_KEY: z.string().optional(),
  SEED_PDF_PATH: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional(),
});

export type Env = z.infer<typeof envSchema>;

let validated: Env | null = null;

export function getEnv(): Env {
  if (!validated) {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
      const issues = result.error.flatten().fieldErrors;
      const msg = Object.entries(issues)
        .map(([k, v]) => `${k}: ${(v ?? []).join(", ")}`)
        .join("; ");
      throw new Error(`Invalid environment: ${msg}`);
    }
    validated = result.data;
  }
  return validated;
}
