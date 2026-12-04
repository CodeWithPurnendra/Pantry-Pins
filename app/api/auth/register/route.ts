import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession } from "@/app/lib/session";
import { db } from "@/app/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || password.length < 8) {
      return NextResponse.json(
        { error: "Valid email and a password of 8+ characters required" },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await db.user.create({ data: { email, passwordHash } });

    await createSession(user.id);
    return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
  } catch (err) {
    console.error("Register failed:", err);
    return NextResponse.json({ error: "Server error, check the terminal" }, { status: 500 });
  }
}