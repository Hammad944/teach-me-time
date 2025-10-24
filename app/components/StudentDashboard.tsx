"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";

interface Assignment {
  id: string;
  title: string;
  description?: string;
  class_id?: string;
}

const StudentDashboard = ({ user }: any) => {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchAssignments = async () => {
      setLoading(true);

      const { data: studentClasses } = await supabase
        .from("class_students")
        .select("class_id")
        .eq("student_id", user.id);
      console.log(studentClasses, " studentClasses");
      const classIds = studentClasses?.map((c: any) => c.class_id) || [];
      console.log(classIds, " classIds");
      const { data: assignmentData } = await supabase
        .from("assignments")
        .select(
          `
          id, 
          due_at,
          class_id,
          lessons(
          id,
          title,
          description,
          type
          )
          `
        )
        .in("class_id", classIds);
      console.log(assignmentData, " assignmentData");
      setAssignments(assignmentData || []);
      setLoading(false);
    };

    fetchAssignments();
  }, [user.id]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-72 bg-white shadow-md p-6 flex flex-col">
        <h2 className="text-xl font-bold mb-4">Your Assignments</h2>
        {loading ? (
          <p className="text-gray-400">Loading assignments...</p>
        ) : assignments.length === 0 ? (
          <p className="text-gray-400">No assignments yet!</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {assignments.map((a) => (
              <li
                key={a.id}
                className="p-3 bg-blue-50 rounded-lg shadow hover:bg-blue-100 transition cursor-pointer"
              >
                <h3 className="font-semibold">{a.lessons?.title}</h3>
                {a.lessons?.description && (
                  <p className="text-sm text-gray-600">
                    {a.lessons?.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <h1 className="text-3xl font-bold mb-4">Welcome, {user.email}</h1>
        <p className="text-gray-600 mb-6">
          Select an assignment from the sidebar to start practicing.
        </p>

        {/* Example Dashboard Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">Playground</h2>
            <p className="text-gray-500 text-sm">
              Explore free practice mode with interactive clocks.
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">Lessons</h2>
            <p className="text-gray-500 text-sm">
              Review lessons assigned by your teacher.
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">Progress Report</h2>
            <p className="text-gray-500 text-sm">
              Track your improvement over time.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
