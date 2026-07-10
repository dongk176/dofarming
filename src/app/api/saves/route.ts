import { NextResponse } from "next/server";
import { getRequiredApiUser } from "@/lib/api-utils";
import { getSavedItems } from "@/lib/recommendations";

export async function GET() {
  const { user, response } = await getRequiredApiUser();

  if (!user) {
    return response;
  }

  return NextResponse.json({ saves: await getSavedItems(user.id) });
}
