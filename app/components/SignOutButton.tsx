"use client";

import { createClient } from "@/lib/client";
import { useRouter } from "next/navigation";
import React from "react";

const SignOutButton = () => {
  const supabase = createClient();
  const rounter = useRouter();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    rounter.refresh();
  };

  return (
    <button
      className="px-4 py-2 cursor-pointer rounded-md bg-red-500 text-white hover:bg-red-600"
      onClick={handleSignOut}
    >
      Sign Out
    </button>
  );
};

export default SignOutButton;
