import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";

export async function POST(req) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  try {
    const { title, description, category } = await req.json();

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system:
          "You are a productivity coach. Given a task, provide one concise, actionable tip to complete it effectively. Max 80 words. Be specific and practical. No fluff.",
        messages: [
          {
            role: "user",
            content: `Task: "${title}"\nDescription: "${description || "none"}"\nCategory: ${category}\n\nProvide a brief actionable tip.`,
          },
        ],
      }),
    });

    if (!response.ok) throw new Error("AI API failed");
    const data = await response.json();
    const suggestion = data.content?.[0]?.text || "Break this into smaller steps and tackle one at a time.";
    return NextResponse.json({ success: true, data: { suggestion } });
  } catch {
    return NextResponse.json({
      success: true,
      data: { suggestion: "Break this task into 2-3 smaller sub-tasks, set a 25-minute timer, and focus on just the first one. Progress beats perfection." },
    });
  }
}
