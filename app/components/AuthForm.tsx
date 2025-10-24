"use client";

import { createClient } from "@/lib/client";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
export const AuthForm = () => {
  const supabase = createClient();
  const rounter = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e?: FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      }

      rounter.refresh();
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleAuth}
      className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-lg p-6"
    >
      <h2 className="text-2xl font-semibold mb-3 text-center">
        {mode === "signin" ? "Sign In" : "Create Account"}
      </h2>

      <label className="block text-sm font-medium mb-1">Email</label>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full px-3 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-sky-400 mb-3"
      />

      <label className="block text-sm font-medium mb-1">Password</label>
      <input
        type="password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full px-3 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-sky-400 mb-4"
      />

      {error && <div className="text-sm text-red-600 mb-3">{error}</div>}

      <button
        type="submit"
        className="w-full py-2 rounded-md bg-sky-600 text-white font-medium hover:bg-sky-700 disabled:opacity-60"
        disabled={loading}
      >
        {loading
          ? "Processing..."
          : mode === "signin"
          ? "Sign in"
          : "Create account"}
      </button>

      <div className="mt-3 text-center text-sm">
        <button
          type="button"
          className="underline text-gray-600"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        >
          {mode === "signin"
            ? "Need an account? Create one"
            : "Have an account? Sign in"}
        </button>
      </div>
    </form>
  );
};
