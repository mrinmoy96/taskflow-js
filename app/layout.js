import "./globals.css";

export const metadata = {
  title: "TaskFlow — Smart Task Management",
  description: "Full-stack CRUD task manager with AI — built with Next.js 16 (JavaScript)",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
