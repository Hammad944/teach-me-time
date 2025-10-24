"use client";

import { useState, useEffect } from "react";
import Clock from "../components/Clock";
import { createClient } from "@/lib/client";

type PlaygroundClientProps = {
  user: any;
  lesson: any;
};

export default function PlaygroundClient({
  user,
  lesson,
}: PlaygroundClientProps) {
  const supabase = createClient();

  const [hour, setHour] = useState(3);
  const [minute, setMinute] = useState(0);
  const [startedAt] = useState<Date>(new Date());
  const [completed, setCompleted] = useState(false);
  const [attempts, setAttempts] = useState<any[]>([]);

  // Rotate hands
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

  const completeLesson = async () => {
    const ended = new Date();
    const duration = Math.floor((ended.getTime() - startedAt.getTime()) / 1000);

    // Example check: lesson wants 3:00
    const correct = hour === 3 && minute === 0;
    const accuracy = correct ? 1 : 0;

    const { error } = await supabase.from("lesson_attempts").insert({
      student_id: user.id,
      lesson_id: lesson.id,
      started_at: startedAt.toISOString(),
      completed_at: ended.toISOString(),
      accuracy,
      duration_seconds: duration,
      details: { chosenHour: hour, chosenMinute: minute },
    });

    if (error) {
      console.error("Insert failed:", error);
      return;
    }

    setCompleted(true);
  };

  useEffect(() => {
    const loadAttempts = async () => {
      const { data, error } = await supabase
        .from("lesson_attempts")
        .select("*")
        .eq("lesson_id", lesson.id)
        .eq("student_id", user.id)
        .order("started_at", { ascending: false });

      if (!error && data) {
        setAttempts(data);
      }
    };

    loadAttempts();
  }, [lesson.id, user.id]);

  useEffect(() => {
    const channel = supabase
      .channel("lesson_attempts_channel")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "lesson_attempts" },
        (payload) => {
          if (
            payload.new.lesson_id === lesson.id &&
            payload.new.student_id === user.id
          ) {
            setAttempts((prev) => [payload.new, ...prev]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [lesson.id, user.id]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <h1 className="text-2xl font-bold mb-6 text-gray-700">
        Welcome, {user.email} 👋
      </h1>

      {/* Clock */}
      <Clock hour={hour} minute={minute} />

      {/* Controls */}
      <div className="mt-8 grid grid-cols-2 gap-4">
        <button
          onClick={() => rotateHour(1)}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700"
        >
          +1 Hour
        </button>
        <button
          onClick={() => rotateHour(-1)}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700"
        >
          -1 Hour
        </button>
        <button
          onClick={() => rotateMinute(5)}
          className="px-4 py-2 rounded-lg bg-green-600 text-white shadow hover:bg-green-700"
        >
          +5 Min
        </button>
        <button
          onClick={() => rotateMinute(-5)}
          className="px-4 py-2 rounded-lg bg-green-600 text-white shadow hover:bg-green-700"
        >
          -5 Min
        </button>

        {/* Extra buttons */}
        <button
          onClick={resetTime}
          className="px-4 py-2 rounded-lg bg-gray-600 text-white shadow hover:bg-gray-700 col-span-2"
        >
          Reset to 3:00
        </button>
        <button
          onClick={setToNow}
          className="px-4 py-2 rounded-lg bg-purple-600 text-white shadow hover:bg-purple-700 col-span-2"
        >
          Set to Now
        </button>
      </div>

      {/* Current Time */}
      <p className="mt-6 text-lg font-medium text-gray-700">
        Current Time:{" "}
        <span className="font-bold">
          {hour === 0 ? 12 : hour}:{minute.toString().padStart(2, "0")}
        </span>
      </p>

      {/* Submit button */}
      {!completed ? (
        <button
          onClick={completeLesson}
          className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700"
        >
          Submit Attempt
        </button>
      ) : (
        <p className="mt-6 text-lg text-green-700 font-semibold">
          ✅ Attempt recorded!
        </p>
      )}

      {/* Past Attempts */}
      <div className="mt-10 w-full max-w-md">
        <h2 className="text-lg font-semibold mb-2">Past Attempts</h2>
        <ul className="bg-white shadow rounded-lg divide-y">
          {attempts.map((a) => (
            <li key={a.id} className="px-4 py-2 flex justify-between text-sm">
              <span>{new Date(a.started_at).toLocaleString()}</span>
              <span
                className={
                  a.accuracy === 1
                    ? "text-green-600 font-medium"
                    : "text-red-600 font-medium"
                }
              >
                {a.accuracy === 1 ? "✔ Correct" : "✘ Wrong"}
              </span>
            </li>
          ))}
          {attempts.length === 0 && (
            <li className="px-4 py-2 text-gray-500 text-sm">No attempts yet</li>
          )}
        </ul>
      </div>
    </div>
  );
}
