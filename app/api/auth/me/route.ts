import { NextResponse } from "next/server";
import { getSession } from "@/app/lib/session";
import { db } from "@/app/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null });
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true },
  });
  return NextResponse.json({ user });
}