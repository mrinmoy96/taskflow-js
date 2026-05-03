import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { getTasksByUserId, createTask } from "@/lib/db";
import { CreateTaskSchema } from "@/lib/validators";

export async function GET(req) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const category = searchParams.get("category");
  const search = searchParams.get("search")?.toLowerCase();

  let tasks = getTasksByUserId(user.userId);

  if (status && status !== "all") tasks = tasks.filter((t) => t.status === status);
  if (priority && priority !== "all") tasks = tasks.filter((t) => t.priority === priority);
  if (category && category !== "all") tasks = tasks.filter((t) => t.category === category);
  if (search) tasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(search) || t.description.toLowerCase().includes(search)
  );

  tasks.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return NextResponse.json({ success: true, data: tasks });
}

export async function POST(req) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const result = CreateTaskSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const task = createTask({
      ...result.data,
      userId: user.userId,
      dueDate: result.data.dueDate ?? null,
      tags: result.data.tags ?? [],
    });
    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (err) {
    console.error("Create task error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
