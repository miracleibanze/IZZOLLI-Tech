"use client";

import { useState } from "react";

export function LogoutButton() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function logout() {
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setError("Sign out could not be completed. Please retry.");
        return;
      }
      window.location.assign("/");
    } catch {
      setError("Unable to reach the server. Please retry.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={logout}
        disabled={pending}
        className="min-h-10 rounded-lg px-3 text-sm font-semibold text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-50"
      >
        {pending ? "Signing out..." : "Sign out"}
      </button>
      {error ? <p role="alert" className="mt-1 text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
