// app/teacher/page.tsx
import { redirect } from "next/navigation";
import { createClient } from "@/lib/server";
import CreateAssignmentForm from "./CreateAssignmentForm";

export default async function TeacherPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  // Only show data for classes owned by the teacher
  const { data: classes } = await supabase
    .from("classes")
    .select("id, name, grade")
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: false });

  const { data: lessons } = await supabase
    .from("lessons")
    .select("id, title, type, is_premium")
    .order("created_at", { ascending: true });

  const { data: assignments, error } = await supabase
    .from("assignments")
    .select(
      `
    id,
    due_at,
    created_at,
    class_id,
    lesson_id,
    lessons (
      id,
      title
    ),
    classes (
      id,
      name
    ),
    student_assignments (
      id,
      status,
      completed_at,
      student_id
    )
  `
    )
    .eq("assigned_by", user.id)
    .order("due_at", { ascending: true });

  console.log(assignments, error);
  if (assignments) {
    const studentIds = assignments.flatMap((a) =>
      a.student_assignments?.map((sa) => sa.student_id)
    );
    console.log(studentIds, " console.log(studentIds,");

    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .in("id", studentIds);

    console.log(profiles, " console.log(profiles,");

    const profileMap = new Map(profiles?.map((p) => [p.id, p]));
    //Merge profiles into student_assignemtns
    assignments?.forEach((a) => {
      a.student_assignments = a.student_assignments?.map((sa) => ({
        ...sa,
        profiles: profileMap.get(sa.student_id) || null,
      }));
    });

    console.log(assignments, " assignments with merged profiles");
  }

  if (error) {
    console.error(error);
    return <p>Error loading assignments.</p>;
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto py-10 px-4 space-y-8">
        <h1 className="text-2xl font-semibold">Teacher Dashboard</h1>

        <section className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-medium mb-4">Create Assignment</h2>
          <CreateAssignmentForm
            userId={user.id}
            classes={classes ?? []}
            lessons={lessons ?? []}
          />
        </section>

        <section className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-medium mb-4">Your Assignments</h2>
          {assignments?.length ? (
            <ul className="space-y-3">
              {assignments.map((a: any) => (
                <li
                  key={a.id}
                  className="border rounded-lg p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium">
                      {a.lessons?.title} • Class: {a.classes?.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {a.due_at
                        ? `Due : ${new Date(a.due_at).toLocaleString()}`
                        : ""}
                    </div>
                    <div className="mt-3">
                      <h3 className="text-sm font-semibold mb-2">
                        Student Status
                      </h3>
                      <ul className="space-y-1">
                        {a.student_assignments?.map((sa: any) => (
                          <li key={sa.id} className="text-sm">
                            Student: {sa.profiles?.full_name || sa.student_id}{" "}
                            <span
                              className={
                                sa.status === "completed"
                                  ? "text-green-600 mr-2"
                                  : "text-yellow-600 mr-2"
                              }
                            >
                              {sa.status}
                            </span>
                            {sa.completed_at
                              ? `(done at ${new Date(
                                  sa.completed_at
                                ).toLocaleString()})`
                              : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <a
                    className="text-blue-600 hover:underline"
                    href={`/lesson/${a.lesson_id}?assignment=${a.id}`}
                  >
                    Preview
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-600">No assignments yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
