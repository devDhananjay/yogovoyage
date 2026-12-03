"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { LockKeyhole, LogIn, Mail } from "lucide-react";
import Button from "@/components/Button";
import { getAuthRedirect, navigateAfterAuth } from "@/lib/auth-navigation";

export default function LoginForm({ next }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.user) {
        throw new Error(typeof data?.error === "string" ? data.error : "Could not sign in. Please try again.");
      }
      navigateAfterAuth(getAuthRedirect(next, data.user.role));
    } catch (error) {
      setError(error instanceof Error && !(error instanceof TypeError) ? error.message : "Could not sign in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto w-full max-w-md"
    >
      <h1 className="text-3xl text-navy sm:text-4xl">Welcome back</h1>
      <p className="mt-3 text-base text-muted">
        Log in to manage favourites, travel plans and past trips.
      </p>

      <label className="form-field mt-6">
        <span><Mail aria-hidden="true" />Email</span>
        <input
          type="email"
          autoComplete="email"
          className="form-control"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label className="form-field mt-3">
        <span><LockKeyhole aria-hidden="true" />Password</span>
        <input
          type="password"
          autoComplete="current-password"
          className="form-control"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>

      {error ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" className="mt-5 w-full" size="lg" disabled={loading}>
        <LogIn size={18} aria-hidden="true" />
        {loading ? "Signing in..." : "Sign in"}
      </Button>

      <p className="mt-4 text-center text-sm text-muted">
        New here?{" "}
        <Link href={{ pathname: "/register", query: next ? { next } : undefined }} className="font-semibold text-brand hover:underline">
          Create account
        </Link>
      </p>
    </form>
  );
}
