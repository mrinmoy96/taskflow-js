import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { getTaskById, updateTask, deleteTask } from "@/lib/db";
import { UpdateTaskSchema } from "@/lib/validators";

export async function GET(req, { params }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const task = getTaskById(id, user.userId);
  if (!task) return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: task });
}

export async function PATCH(req, { params }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const result = UpdateTaskSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }
    const { id } = await params;
    const task = updateTask(id, user.userId, result.data);
    if (!task) return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: task });
  } catch (err) {
    console.error("Update task error:", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const deleted = deleteTask(id, user.userId);
  if (!deleted) return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
  return NextResponse.json({ success: true, message: "Task deleted" });
}
