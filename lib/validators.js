import { z } from "zod";

export const RegisterSchema = z.object({
  name: z.string().min(2).max(50).trim(),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).max(72),
});

export const LoginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1),
});

export const CreateTaskSchema = z.object({
  title: z.string().min(1).max(200).trim(),
  description: z.string().max(2000).default(""),
  priority: z.enum(["low", "medium", "high", "critical"]),
  status: z.enum(["todo", "in_progress", "review", "done"]),
  category: z.enum(["work", "personal", "health", "learning", "other"]),
  dueDate: z.string().nullable().optional(),
  tags: z.array(z.string().max(30)).max(10).default([]),
  aiSuggestion: z.string().optional(),
});

export const UpdateTaskSchema = CreateTaskSchema.partial();
