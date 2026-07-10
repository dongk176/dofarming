import { z } from "zod";

const baseEnvSchema = z.object({
  DATABASE_URL: z.string().optional(),
  DIRECT_URL: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  SESSION_SECRET: z.string().optional()
});

const authEnvSchema = baseEnvSchema.extend({
  SESSION_SECRET: z.string().min(32)
});

export function getBaseEnv() {
  return baseEnvSchema.parse(process.env);
}

export function getAuthEnv() {
  return authEnvSchema.parse(process.env);
}

export function hasDatabaseEnv() {
  return Boolean(process.env.DATABASE_URL);
}
