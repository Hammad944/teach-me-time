// app/student/page.tsx
import { redirect } from "next/navigation";
import { createClient } from "@/lib/server";

export default async function StudentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  // Get assignments for classes the student belongs to
  // Uses class_students (your junction table)
  const { data: rows, error } = await supabase
    .from("student_assignments")
    .select(
      `
    id,
    status,
    completed_at,
    assignments (
      id,
      due_at,
      lessons ( id, title, type, is_premium ),
      classes ( id, name )
    )
  `
    )
    .eq("student_id", user.id)
    .order("created_at", { ascending: false });
  console.log(rows, " console.log(rows,");
  if (error) {
    console.error(error);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto py-10 px-4">
        <h1 className="text-2xl font-semibold mb-6">Your Assignments</h1>

        {rows?.length === 0 ? (
          <p className="text-gray-600">No assignments yet.</p>
        ) : (
          <ul className="space-y-4">
            {rows?.map((a: any) => (
              <li
                key={a.id}
                className="bg-white rounded-xl shadow p-4 flex items-center justify-between"
              >
                <div>
                  <div className="font-medium">
                    {a.assignments?.lessons?.title ?? "Lesson"}
                    Status: {a.status}
                  </div>
                  <div className="text-sm text-gray-500">
                    Class: {a.classes?.name ?? "-"}
                    {a.due_at
                      ? ` • Due: ${new Date(a.due_at).toLocaleString()}`
                      : ""}
                  </div>
                </div>
                <a
                  href={`/lesson/${a.assignments.lessons.id}?assignment=${a.assignments.id}`}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                >
                  Start
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
