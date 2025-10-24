// app/lesson/[lessonId]/LessonClient.tsx
"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/client";
import Clock from "@/app/components/Clock";

type Props = {
  user: { id: string; email: string | null };
  lesson: any;
  assignmentId?: string | null;
};

export default function LessonClient({ user, lesson, assignmentId }: Props) {
  const supabase = createClient();

  // Start with a deterministic time per lesson type (can be randomized later)
  const [hour, setHour] = useState(3);
  const [minute, setMinute] = useState(0);

  // capture start time once on mount (no SSR hydration issues)
  const startedAtRef = useRef<number>(Date.now());
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string>("");

  const rotateHour = (h: number) => setHour((prev) => (prev + h + 12) % 12);
  const rotateMinute = (m: number) => setMinute((prev) => (prev + m + 60) % 60);

  const resetTime = () => {
    setHour(3);
    setMinute(0);
  };

  const setToNow = () => {
    const now = new Date();
    setHour(now.getHours() % 12);
    setMinute(now.getMinutes());
  };

  // naive correctness check for demo; later: derive from lesson.config
  const isCorrect = () => hour === 3 && minute === 0;

  const submitAttempt = async () => {
    setSaving(true);
    setMsg("");

    const ended = Date.now();
    const duration = Math.max(
      0,
      Math.floor((ended - startedAtRef.current) / 1000)
    );
    const accuracy = isCorrect() ? 1 : 0;

    // 1) Record rich attempt
    const { error: aErr } = await supabase.from("lesson_attempts").insert({
      student_id: user.id,
      lesson_id: lesson.id,
      started_at: new Date(startedAtRef.current).toISOString(),
      completed_at: new Date(ended).toISOString(),
      accuracy,
      duration_seconds: duration,
      details: { chosenHour: hour, chosenMinute: minute },
    });

    // 2) If launched from an assignment, record a simple score row too
    if (assignmentId) {
      await supabase.from("attempts").insert({
        student_id: user.id,
        assignment_id: assignmentId,
        score: Math.round(accuracy * 100),
        completed_at: new Date(ended).toISOString(),
      });
    }

    setSaving(false);

    if (aErr) {
      setMsg(`❌ ${aErr.message}`);
      return;
    }
    setCompleted(true);
    setMsg("✅ Attempt recorded!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold">
            {lesson.title} {assignmentId ? "• Assignment" : "• Practice"}
          </h1>
          <div className="text-sm text-gray-500">{user.email}</div>
        </div>

        <div className="flex flex-col items-center">
          <Clock hour={hour} minute={minute} />

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={() => rotateHour(1)}
              className="px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            >
              +1 Hour
            </button>
            <button
              onClick={() => rotateHour(-1)}
              className="px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            >
              -1 Hour
            </button>
            <button
              onClick={() => rotateMinute(5)}
              className="px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
            >
              +5 Min
            </button>
            <button
              onClick={() => rotateMinute(-5)}
              className="px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
            >
              -5 Min
            </button>

            <button
              onClick={resetTime}
              className="col-span-2 px-3 py-2 rounded-lg bg-gray-600 text-white hover:bg-gray-700"
            >
              Reset to 3:00
            </button>
            <button
              onClick={setToNow}
              className="col-span-2 px-3 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700"
            >
              Set to Now
            </button>
          </div>

          <p className="mt-4 text-gray-700">
            Current Time:{" "}
            <span className="font-semibold">
              {hour === 0 ? 12 : hour}:{minute.toString().padStart(2, "0")}
            </span>
          </p>

          {!completed ? (
            <button
              disabled={saving}
              onClick={submitAttempt}
              className="mt-6 px-6 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? "Submitting..." : "Submit Attempt"}
            </button>
          ) : (
            <p className="mt-6 text-lg text-emerald-700 font-semibold">{msg}</p>
          )}
          {!completed && msg && <p className="mt-3 text-sm">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
