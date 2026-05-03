import { NextResponse } from "next/server";
import { LoginSchema } from "@/lib/validators";
import { findUserByEmail } from "@/lib/db";
import { signToken, COOKIE_NAME, setCookieOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    const body = await req.json();
    const result = LoginSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ success: false, error: "Invalid credentials format" }, { status: 400 });
    }

    const { email, password } = result.data;
    const user = findUserByEmail(email);
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return NextResponse.json({ success: false, error: "Invalid email or password" }, { status: 401 });
    }

    const token = signToken({ userId: user.id, email: user.email, name: user.name });
    const res = NextResponse.json({
      success: true,
      data: { user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt } },
    });
    res.cookies.set(COOKIE_NAME, token, setCookieOptions());
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
