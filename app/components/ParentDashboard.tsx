"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";

interface Child {
  id: string;
  email: string;
  class_students?: { class_id: string }[];
}

const ParentDashboard = ({ user }: any) => {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchChildren = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("profiles")
        .select("id, email, class_students(class_id)")
        .eq("parent_id", user.id);

      setChildren(data || []);
      setLoading(false);
    };
    fetchChildren();
  }, [user.id]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-72 bg-white shadow-md p-6 flex flex-col">
        <h2 className="text-xl font-bold mb-4">Your Children</h2>
        {loading ? (
          <p className="text-gray-400">Loading children...</p>
        ) : children.length === 0 ? (
          <p className="text-gray-400">No children linked to your account.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {children.map((child) => (
              <li
                key={child.id}
                className="p-3 bg-blue-50 rounded-lg shadow hover:bg-blue-100 transition cursor-pointer"
              >
                <h3 className="font-semibold">{child.email}</h3>
                <p className="text-sm text-gray-600">
                  Classes: {child.class_students?.length || 0}
                </p>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <h1 className="text-3xl font-bold mb-4">Welcome, {user.email}</h1>
        <p className="text-gray-600 mb-6">
          Select a child from the sidebar to view their progress and
          assignments.
        </p>

        {/* Example Parent Insights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">Track Progress</h2>
            <p className="text-gray-500 text-sm">
              Monitor your children’s assignment completion and performance.
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">Stay Informed</h2>
            <p className="text-gray-500 text-sm">
              Get updates on classes, assignments, and teacher feedback.
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold mb-2">Support Learning</h2>
            <p className="text-gray-500 text-sm">
              Help your children succeed by keeping track of their progress.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ParentDashboard;
