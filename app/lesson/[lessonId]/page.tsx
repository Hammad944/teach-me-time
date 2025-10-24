import { createClient } from "@/lib/server";
import LessonClient from "./LessonClient";

type PageProps = {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ assignment?: string }>;
};

export default async function LessonPage({ params, searchParams }: PageProps) {
  // ✅ await the Promises
  const { lessonId } = await params;
  const { assignment } = await searchParams;

  const supabase = await createClient();

  // 1. Fetch the lesson
  const { data: lesson, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("id", lessonId)
    .single();

  if (error || !lesson) {
    return <div className="p-6">❌ Lesson not found</div>;
  }

  // 2. Get the current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <div className="p-6">❌ You must be logged in</div>;
  }

  // 3. Pass lesson + user to client component
  return (
    <LessonClient
      user={{ id: user.id, email: user.email as string }}
      lesson={lesson}
      assignmentId={assignment ?? null}
    />
  );
}
