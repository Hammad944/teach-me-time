"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";

interface Class {
  id: string;
  name: string;
  description?: string;
}

const TeacherDashboard = ({ user }: any) => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchClasses = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("classes")
        .select("*")
        .eq("teacher_id", user.id);

      setClasses(data || []);
      setLoading(false);
    };
    fetchClasses();
  }, [user.id]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-72 bg-white shadow-md p-6 flex flex-col">
        <h2 className="text-xl font-bold mb-4">Your Classes</h2>
        {loading ? (
          <p className="text-gray-400">Loading classes...</p>
        ) : classes.length === 0 ? (
          <p className="text-gray-400">No classes assigned yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {classes.map((cls) => (
              <li
                key={cls.id}
                className="p-3 bg-green-50 rounded-lg shadow hover:bg-green-100 transition cursor-pointer"
              >
                <h3 className="font-semibold">{cls.name}</h3>
                {cls.description && (
                  <p className="text-sm text-gray-600">{cls.description}</p>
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
          Select a class from the sidebar to view students and assignments.
        </p>

        {/* Example Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">Manage Assignments</h2>
            <p className="text-gray-500 text-sm">
              Create, edit, and review assignments for your classes.
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">
              Track Student Progress
            </h2>
            <p className="text-gray-500 text-sm">
              View reports and performance analytics for your students.
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">Class Management</h2>
            <p className="text-gray-500 text-sm">
              Add/remove students, assign groups, and set class details.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;
