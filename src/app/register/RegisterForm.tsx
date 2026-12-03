"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { LockKeyhole, Mail, Phone, UserRound, UserRoundPlus } from "lucide-react";
import Button from "@/components/Button";
import { getAuthRedirect, navigateAfterAuth } from "@/lib/auth-navigation";

export default function RegisterForm({ next }: { next?: string }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    packageEmailOptIn: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.user) {
        throw new Error(typeof data?.error === "string" ? data.error : "Could not create your account. Please try again.");
      }
      navigateAfterAuth(getAuthRedirect(next, data.user.role));
    } catch (error) {
      setError(error instanceof Error && !(error instanceof TypeError) ? error.message : "Could not create your account. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto w-full max-w-md"
    >
      <h1 className="text-3xl text-navy sm:text-4xl">Create your account</h1>
      <p className="mt-3 text-base text-muted">
        Save plans, mark favourites and keep your travel history in one place.
      </p>

      <label className="form-field mt-6">
        <span><UserRound aria-hidden="true" />Full name</span>
        <input
          className="form-control"
          value={form.name}
          autoComplete="name"
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          required
        />
      </label>
      <label className="form-field mt-3">
        <span><Mail aria-hidden="true" />Email</span>
        <input
          type="email"
          autoComplete="email"
          className="form-control"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          required
        />
      </label>
      <label className="form-field mt-3">
        <span><Phone aria-hidden="true" />Phone</span>
        <input
          className="form-control"
          value={form.phone}
          autoComplete="tel"
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          placeholder="10-digit mobile"
        />
      </label>
      <label className="form-field mt-3">
        <span><LockKeyhole aria-hidden="true" />Password</span>
        <input
          type="password"
          autoComplete="new-password"
          className="form-control"
          value={form.password}
          onChange={(e) =>
            setForm((f) => ({ ...f, password: e.target.value }))
          }
          minLength={6}
          required
        />
      </label>

      {error ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      <label className="mt-4 flex items-start gap-2.5 text-sm text-navy">
        <input type="checkbox" className="mt-1 accent-brand" checked={form.packageEmailOptIn} onChange={(event) => setForm((current) => ({ ...current, packageEmailOptIn: event.target.checked }))} />
        Email me about newly published holiday packages
      </label>

      <Button
        type="submit"
        className="mt-5 w-full"
        size="lg"
        disabled={loading}
      >
        <UserRoundPlus size={18} aria-hidden="true" />
        {loading ? "Creating..." : "Create account"}
      </Button>

      <p className="mt-4 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href={{ pathname: "/login", query: next ? { next } : undefined }} className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
