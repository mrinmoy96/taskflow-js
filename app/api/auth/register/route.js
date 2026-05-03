import { NextResponse } from "next/server";
import { RegisterSchema } from "@/lib/validators";
import { findUserByEmail, createUser } from "@/lib/db";
import { signToken, COOKIE_NAME, setCookieOptions } from "@/lib/auth";

export async function POST(req) {
  try {
    const body = await req.json();
    const result = RegisterSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const { name, email, password } = result.data;
    if (findUserByEmail(email)) {
      return NextResponse.json({ success: false, error: "Email already registered" }, { status: 409 });
    }

    const user = createUser(name, email, password);
    const token = signToken({ userId: user.id, email: user.email, name: user.name });

    const res = NextResponse.json({ success: true, data: { user } }, { status: 201 });
    res.cookies.set(COOKIE_NAME, token, setCookieOptions());
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
