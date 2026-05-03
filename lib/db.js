import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

// In-memory store — swap with Prisma + PostgreSQL/MySQL/MongoDB for production
const globalDb = global;

if (!globalDb.__db) {
  const demoId = "demo-user-001";
  const salt = bcrypt.genSaltSync(10);
  globalDb.__db = {
    users: [
      {
        id: demoId,
        name: "Demo User",
        email: "demo@taskflow.dev",
        passwordHash: bcrypt.hashSync("demo1234", salt),
        createdAt: new Date("2025-01-01").toISOString(),
      },
    ],
    tasks: [
      {
        id: uuidv4(),
        title: "Set up CI/CD pipeline",
        description: "Configure GitHub Actions for automated deployment to Vercel",
        priority: "high",
        status: "in_progress",
        category: "work",
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
        tags: ["devops", "automation"],
        userId: demoId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: uuidv4(),
        title: "Complete 3D Portfolio project",
        description: "Finish the Three.js animations and deploy to production",
        priority: "critical",
        status: "todo",
        category: "personal",
        dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
        tags: ["react", "threejs", "portfolio"],
        userId: demoId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: uuidv4(),
        title: "Review pull requests",
        description: "Check open PRs for code quality and merge when ready",
        priority: "medium",
        status: "review",
        category: "work",
        dueDate: null,
        tags: ["code-review"],
        userId: demoId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: uuidv4(),
        title: "Learn advanced React patterns",
        description: "Study compound components, render props, and custom hooks",
        priority: "low",
        status: "todo",
        category: "learning",
        dueDate: null,
        tags: ["react", "learning"],
        userId: demoId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: uuidv4(),
        title: "Morning workout routine",
        description: "30 min cardio + 20 min strength training",
        priority: "medium",
        status: "done",
        category: "health",
        dueDate: null,
        tags: ["fitness"],
        userId: demoId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
  };
}

const db = globalDb.__db;

export function findUserByEmail(email) {
  return db.users.find((u) => u.email === email);
}

export function findUserById(id) {
  return db.users.find((u) => u.id === id);
}

export function createUser(name, email, password) {
  const passwordHash = bcrypt.hashSync(password, 10);
  const user = {
    id: uuidv4(),
    name,
    email,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

export function getTasksByUserId(userId) {
  return db.tasks.filter((t) => t.userId === userId);
}

export function getTaskById(id, userId) {
  return db.tasks.find((t) => t.id === id && t.userId === userId);
}

export function createTask(data) {
  const task = {
    ...data,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.tasks.push(task);
  return task;
}

export function updateTask(id, userId, data) {
  const idx = db.tasks.findIndex((t) => t.id === id && t.userId === userId);
  if (idx === -1) return null;
  db.tasks[idx] = { ...db.tasks[idx], ...data, updatedAt: new Date().toISOString() };
  return db.tasks[idx];
}

export function deleteTask(id, userId) {
  const idx = db.tasks.findIndex((t) => t.id === id && t.userId === userId);
  if (idx === -1) return false;
  db.tasks.splice(idx, 1);
  return true;
}
