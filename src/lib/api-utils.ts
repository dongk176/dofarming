import { NextResponse } from "next/server";
import { requirePrisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/session";

export function jsonError(status: number, code: string, message: string) {
  return NextResponse.json({ error: code, message }, { status });
}

export async function getRequiredApiUser() {
  try {
    const user = await requireCurrentUser();
    return { user, response: null };
  } catch (error) {
    if (error instanceof Response) {
      return { user: null, response: error };
    }

    throw error;
  }
}

export function getRequiredPrismaResponse() {
  try {
    return { prisma: requirePrisma(), response: null };
  } catch {
    return {
      prisma: null,
      response: jsonError(503, "DATABASE_NOT_CONFIGURED", "Database is not configured")
    };
  }
}
