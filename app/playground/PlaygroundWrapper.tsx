// app/playground/PlaygroundWrapper.tsx
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";
import { AuthForm } from "../components/AuthForm";
import PlaygroundClient from "./PlaygroundClient";

export default function PlaygroundWrapper() {
  const [user, setUser] = useState<any | null>(null);
  const [lesson, setLesson] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data: lessons, error } = await supabase
          .from("lessons")
          .select("*")
          .eq("is_premium", false)
          .limit(1);

        if (!error && lessons && lessons.length > 0) {
          setLesson(lessons[0]);
        }
      }

      setLoading(false);
    };

    init();
  }, [supabase]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <AuthForm />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-red-500">
          ⚠️ No lessons available. Please check DB seed.
        </p>
      </div>
    );
  }

  return <PlaygroundClient user={user} lesson={lesson} />;
}
