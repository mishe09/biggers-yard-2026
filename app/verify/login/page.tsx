
"use client";

import {
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function OfficerLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function login(event: FormEvent) {
    event.preventDefault();

    setBusy(true);
    setError("");

    const supabase = createClient("officer");

    try {
      const { error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (authError) {
        throw new Error(
          "Login failed. Check your email and password."
        );
      }

      const response = await fetch(
        "/api/verify/session",
        { cache: "no-store" }
      );

      if (!response.ok) {
        await supabase.auth.signOut();

        throw new Error(
          "This account does not have officer access."
        );
      }

      router.replace("/verify");
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Login failed"
      );

      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fafafa] px-4 py-12 text-[#111]">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-48 -top-24 h-[620px] w-[620px] rounded-full border border-red-200"
      >
        <div className="absolute inset-14 rounded-full border border-black/10" />
        <div className="absolute inset-28 rounded-full border border-red-100" />
        <div className="absolute inset-44 rounded-full border border-black/10" />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute -left-48 bottom-[-160px] h-[520px] w-[520px] rounded-full border border-red-200"
      >
        <div className="absolute inset-16 rounded-full border border-black/10" />
        <div className="absolute inset-32 rounded-full border border-red-100" />
      </div>

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[28px] border border-[#eaeaea] bg-white p-7 shadow-xl sm:p-10">
        <ShieldCheck
          className="text-[#FF0000]"
          size={36}
        />

        <p className="mt-5 text-xs font-extrabold tracking-[.2em] text-[#FF0000]">
          BIGGER&apos;S YARD · STAFF
        </p>

        <h1 className="mt-2 text-3xl font-black tracking-tight">
          Officer login
          <span className="text-[#FF0000]">.</span>
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#666]">
          For authorised ticket verification and
          physical registrations only.
        </p>

        <form
          className="mt-7 space-y-4"
          onSubmit={login}
        >
          <label className="block text-sm font-bold">
            Email

            <input
              className="mt-2 w-full rounded-xl border border-[#ddd] px-4 py-3.5 outline-none focus:border-[#FF0000]"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="officer@example.com"
            />
          </label>

          <label className="block text-sm font-bold">
            Password

            <input
              className="mt-2 w-full rounded-xl border border-[#ddd] px-4 py-3.5 outline-none focus:border-[#FF0000]"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF0000] px-6 py-4 text-sm font-extrabold text-white disabled:bg-[#777]"
          >
            {busy
              ? "Checking account..."
              : "Log in to officer portal"}

            <LogIn size={18} />
          </button>
        </form>

        <Link
          href="/"
          className="mt-7 block text-center text-xs text-[#666] underline"
        >
          Back to Bigger&apos;s Yard
        </Link>
      </div>
    </main>
  );
}
