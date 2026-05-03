# ⚡ TaskFlow — Full-Stack CRUD Task Manager (JavaScript)

> Production-ready task management app built with **Next.js 16 (JavaScript)**, JWT Auth, Zod validation, and AI-powered suggestions.

## 🚀 Quick Start

```bash
npm install
cp .env.example .env.local   # set JWT_SECRET
npm run dev
# → http://localhost:3000
# Demo: demo@taskflow.dev / demo1234
```

## ✨ Features
- **CRUD** — Create, Read, Update, Delete tasks
- **JWT Auth** — httpOnly cookies, bcrypt passwords
- **AI Tips** — Claude Sonnet powered productivity suggestions
- **Board + List views** — Kanban board & list layouts
- **Filters** — Status, priority, category, search
- **Validation** — Zod schemas on all API routes
- **CI/CD** — GitHub Actions + Vercel deployment

## 🛠 Stack
- **Framework**: Next.js 16 App Router (JavaScript)
- **Auth**: JWT + bcryptjs
- **Validation**: Zod
- **AI**: Anthropic Claude Sonnet 4
- **Styling**: Tailwind CSS + CSS Variables
- **Deploy**: Vercel

## 📁 Structure
```
app/
  api/auth/{login,register,logout}/route.js
  api/tasks/route.js
  api/tasks/[id]/route.js
  api/ai/route.js
  page.js  layout.js  globals.css
components/
  AuthPage.js  Dashboard.js  TaskCard.js  TaskModal.js  StatsBar.js
lib/
  auth.js  db.js  validators.js
```

## 🚀 Deploy
```bash
npm i -g vercel && vercel --prod
# Set JWT_SECRET in Vercel dashboard
```

## 👤 Author
**Mrinmoy** · [GitHub](https://github.com/mrinmoy) · [LinkedIn](https://linkedin.com/in/mrinmoy)
