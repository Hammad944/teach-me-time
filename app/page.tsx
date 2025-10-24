// app/page.tsx
import { createClient } from "@/lib/server";
import { AuthForm } from "./components/AuthForm";
import SignOutButton from "./components/SignOutButton";

// Import dashboard components
import StudentDashboard from "./components/StudentDashboard";
import TeacherDashboard from "./components/TeacherDashboard";
import ParentDashboard from "./components/ParentDashboard";

export default async function Home() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  // If user is not signed in
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <AuthForm />
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  // Determine role
  const role = profile?.role;
  // Render based on role
  if (role === "student") {
    return <StudentDashboard user={user} />;
  }

  if (role === "parent") {
    return <ParentDashboard user={user} />;
  }

  if (role === "teacher") {
    return <TeacherDashboard user={user} />;
  }

  // Fallback UI if role is unknown
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-8 text-center">
        <h1 className="text-2xl font-semibold mb-4">Welcome, {user.email}</h1>
        <p className="text-sm text-gray-600 mb-6">
          Your role is not recognized. Please contact support.
        </p>
        <div className="flex justify-center gap-3">
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}
