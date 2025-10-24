// app/teacher/CreateAssignmentForm.tsx
"use client";

import { useState } from "react";
import { createClient } from "@/lib/client";

type Props = {
  userId: string;
  classes: { id: string; name: string }[];
  lessons: { id: string; title: string; is_premium: boolean }[];
};

export default function CreateAssignmentForm({
  userId,
  classes,
  lessons,
}: Props) {
  const supabase = createClient();
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [lessonId, setLessonId] = useState(lessons[0]?.id ?? "");
  const [dueAt, setDueAt] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string>("");

  const submit = async () => {
    setSaving(true);
    setMsg("");

    //Insert into assignments
    const payload: any = {
      class_id: classId,
      lesson_id: lessonId,
      assigned_by: userId,
    };
    if (dueAt) payload.due_at = new Date(dueAt).toISOString();

    const { data: assignments, error: aError } = await supabase
      .from("assignments")
      .insert(payload)
      .select()
      .single();

    setSaving(false);

    if (aError) {
      setMsg(`${aError.message}`);
    } else {
      setMsg("Assignment created");
    }
    //Fetch all students in this class
    const { data: students, error: sError } = await supabase
      .from("class_students")
      .select("student_id")
      .eq("class_id", classId);

    if (sError) {
      setMsg(`${sError.message}`);
      setSaving(false);
      return;
    }

    //Insert student assignments rows
    if (students?.length) {
      const studentAssignments = students.map((s) => ({
        assignment_id: assignments.id,
        student_id: s.student_id,
        status: "pending",
      }));

      const { error: saError } = await supabase
        .from("student_assignments")
        .insert(studentAssignments);

      if (saError) {
        setMsg(`${saError.message}`);
        setSaving(false);
        return;
      }
    }

    setSaving(false);
    setMsg("Assignment created and assigned to students");
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <select
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          className="border rounded-lg p-2"
        >
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={lessonId}
          onChange={(e) => setLessonId(e.target.value)}
          className="border rounded-lg p-2"
        >
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title} {l.is_premium ? "• Premium" : ""}
            </option>
          ))}
        </select>

        <input
          type="datetime-local"
          value={dueAt}
          onChange={(e) => setDueAt(e.target.value)}
          className="border rounded-lg p-2"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          disabled={saving}
          onClick={submit}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Create Assignment"}
        </button>
        {msg && <span className="text-sm">{msg}</span>}
      </div>
    </div>
  );
}
