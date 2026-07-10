import { NextResponse } from "next/server";
import { getRequiredApiUser } from "@/lib/api-utils";
import { getUserStats } from "@/lib/stats";

export async function GET() {
  const { user, response } = await getRequiredApiUser();

  if (!user) {
    return response;
  }

  return NextResponse.json({ stats: await getUserStats(user.id) });
}
