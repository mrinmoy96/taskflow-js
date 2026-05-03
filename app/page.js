import { getAuthUser } from "@/lib/auth";
import Dashboard from "@/components/Dashboard";
import AuthPage from "@/components/AuthPage";

export default async function Home() {
  const user = await getAuthUser();
  if (user) return <Dashboard user={user} />;
  return <AuthPage />;
}
