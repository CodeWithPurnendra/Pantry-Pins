import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession } from "@/app/lib/session";
import { db } from "@/app/lib/db";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const user = await db.user.findUnique({ where: { email } });

  // same message for both failures, so you don't reveal which emails exist
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  await createSession(user.id);
  return NextResponse.json({ id: user.id, email: user.email });
}