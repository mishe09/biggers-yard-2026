// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
// import { createClient } from "@/lib/supabase/client";

// export default function AdminLogin() {
//   const router = useRouter();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [show, setShow] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [checking, setChecking] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const check = async () => {
//       try {
//         const response = await fetch("/api/admin/session", { cache: "no-store" });
//         if (response.ok) {
//           router.replace("/admin");
//           router.refresh();
//           return;
//         }
//       } catch { /* The form remains available. */ }
//       setChecking(false);
//     };
//     void check();
//   }, [router]);

//   async function signIn(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     if (busy) return;
//     setError("");
//     setBusy(true);
//     try {
//       const supabase = createClient("admin");
//       const { error: authError } = await supabase.auth.signInWithPassword({
//         email: email.trim().toLowerCase(), password,
//       });
//       if (authError) throw new Error("Incorrect email or password.");
//       const response = await fetch("/api/admin/session", { cache: "no-store" });
//       if (!response.ok) {
//         // Prevent keeping a non-admin session when this is an admin-only login.
//         await supabase.auth.signOut();
//         if (response.status === 403) throw new Error("This account does not have administrator access.");
//         throw new Error("Could not verify administrator access. Please retry.");
//       }
//       window.location.assign("/admin");
//     } catch (cause) {
//       setError(cause instanceof Error ? cause.message : "Could not sign in.");
//       setBusy(false);
//     }
//   }

//   return (
//     <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#09090b] px-5 text-white">
//       <div aria-hidden="true" className="pointer-events-none absolute -right-52 -top-60 -z-10 size-[700px] rounded-full border border-red-600/30"><div className="absolute inset-12 rounded-full border border-red-500/20"/><div className="absolute inset-28 rounded-full border border-white/10"/><div className="absolute inset-48 rounded-full border border-red-500/15"/></div>
//       <div aria-hidden="true" className="pointer-events-none absolute -bottom-64 -left-60 -z-10 size-[780px] rounded-full border border-white/10"><div className="absolute inset-16 rounded-full border border-red-500/20"/><div className="absolute inset-32 rounded-full border border-white/10"/><div className="absolute inset-48 rounded-full border border-red-500/15"/></div>
//       <header className="mx-auto flex w-full max-w-6xl items-center justify-between py-7">
//         <Link href="/" className="text-xl font-black tracking-[-.05em]">BIGGER'S <span className="text-[#ff2233]">YARD</span><span className="ml-2 text-[9px] font-bold uppercase tracking-[.18em] text-white/40">Admin</span></Link>
//         <Link href="/" className="text-xs font-semibold text-white/55 hover:text-white">Back to website</Link>
//       </header>
//       <section className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center pb-20 pt-12">
//         <div className="mb-6 flex size-14 items-center justify-center rounded-2xl border border-red-500/40 bg-red-500/10 text-[#ff3948]"><ShieldCheck size={26}/></div>
//         <div className="mb-3 text-[11px] font-black uppercase tracking-[.25em] text-[#ff3948]">Restricted access · Christmas 2026</div>
//         <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Command <span className="text-[#ff2233]">Centre.</span></h1>
//         <p className="mt-4 text-sm leading-7 text-white/55">Sign in using your authorised administrator account. Guest accounts cannot access this area.</p>
//         <form className="mt-9 space-y-5 rounded-[28px] border border-white/10 bg-white/[.055] p-6 shadow-2xl backdrop-blur-xl sm:p-8" onSubmit={signIn}>
//           <label className="block text-xs font-bold text-white/80">Admin email
//             <div className="relative mt-2"><Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" size={18}/><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com" className="w-full rounded-xl border border-white/15 bg-black/40 py-4 pl-12 pr-4 text-sm text-white outline-none placeholder:text-white/25 focus:border-red-500"/></div>
//           </label>
//           <label className="block text-xs font-bold text-white/80">Password
//             <div className="relative mt-2"><LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" size={18}/><input required type={show?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-white/15 bg-black/40 py-4 pl-12 pr-12 text-sm text-white outline-none placeholder:text-white/25 focus:border-red-500"/><button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(v=>!v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50">{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>
//           </label>
//           {error && <p role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs leading-6 text-red-200">{error}</p>}
//           <button disabled={busy||checking||!email||!password} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ed1025] px-6 py-4 text-sm font-black text-white transition hover:bg-[#c9081b] disabled:cursor-not-allowed disabled:opacity-50">{checking?"Checking session...":busy?"Signing in...":"Enter admin portal"}<ArrowRight size={18}/></button>
//         </form>
//         <p className="mt-7 text-center text-xs text-white/30">Protected by Supabase authentication and server-side role checks.</p>
//       </section>
//     </main>
//   );
// }





"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import {
  createClient,
} from "@/lib/supabase/client";

// ============================================
// TYPES
// ============================================

type AdminSessionResponse = {
  name?: string;
  email?: string;
  role?: string;
  error?: string;
  code?: string;
};

// ============================================
// ADMIN LOGIN PAGE
// ============================================

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);

  const [error, setError] = useState("");

  // ============================================
  // CHECK EXISTING ADMIN SESSION
  // ============================================

  useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      try {
        const response = await fetch(
          "/api/admin/session",
          {
            method: "GET",
            cache: "no-store",
            credentials: "same-origin",
          }
        );

        if (!active) return;

        if (response.ok) {
          window.location.replace("/admin");
          return;
        }
      } catch (cause) {
        console.warn(
          "[ADMIN LOGIN] Existing session check:",
          cause
        );
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    }

    void checkExistingSession();

    return () => {
      active = false;
    };
  }, []);

  // ============================================
  // SIGN IN
  // ============================================

  async function signIn(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy || checking) {
      return;
    }

    setError("");
    setBusy(true);

    try {
      // IMPORTANT:
      // Use the ADMIN session, not the guest session.
      const supabase = createClient("admin");

      // STEP 1: Authenticate administrator.
      const {
        data: loginData,
        error: authError,
      } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (authError || !loginData.user) {
        throw new Error(
          authError?.message ||
            "Incorrect email or password."
        );
      }

      console.log(
        "[ADMIN LOGIN] Authentication successful."
      );

      // STEP 2: Confirm admin session exists.
      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (
        sessionError ||
        !sessionData.session
      ) {
        throw new Error(
          "Admin login succeeded, but the browser did not save the admin session."
        );
      }

      // STEP 3: Verify administrator permission.
      const response = await fetch(
        "/api/admin/session",
        {
          method: "GET",
          cache: "no-store",
          credentials: "same-origin",

          headers: {
            Accept: "application/json",
          },
        }
      );

      const result: AdminSessionResponse =
        await response
          .json()
          .catch(() => ({}));

      console.log(
        "[ADMIN LOGIN] Permission check:",
        {
          status: response.status,
          code: result.code || null,
          role: result.role || null,
        }
      );

      // STEP 4: Handle failed verification.
      if (!response.ok) {
        if (response.status === 403) {
          // Only sign out if access is explicitly denied.
          await supabase.auth.signOut();

          throw new Error(
            result.error ||
              "This account does not have administrator access."
          );
        }

        if (response.status === 401) {
          throw new Error(
            "Admin authentication worked, but the server cannot find the admin session. " +
              "Check the separate admin cookie configuration. " +
              `(Code: ${result.code || "NO_ADMIN_SESSION"})`
          );
        }

        if (response.status === 500) {
          throw new Error(
            (result.error ||
              "The admin server encountered an error.") +
              ` (Code: ${result.code || "SERVER_ERROR"})`
          );
        }

        throw new Error(
          result.error ||
            `Administrator verification failed (HTTP ${response.status}).`
        );
      }

      // STEP 5: Confirm the returned role.
      if (result.role !== "super_admin") {
        throw new Error(
          "The server did not confirm the super_admin role."
        );
      }

      // STEP 6: Open Admin Dashboard.
      window.location.replace("/admin");
    } catch (cause) {
      console.error(
        "[ADMIN LOGIN] Login failed:",
        cause
      );

      setError(
        cause instanceof Error
          ? cause.message
          : "Could not sign in. Please try again."
      );

      setBusy(false);
    }
  }

  // ============================================
  // PAGE DESIGN
  // ============================================

  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#09090b] px-5 text-white">

      {/* Background red and black rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-52 -top-60 -z-10 size-[700px] rounded-full border border-red-600/30"
      >
        <div className="absolute inset-12 rounded-full border border-red-500/20" />
        <div className="absolute inset-28 rounded-full border border-white/10" />
        <div className="absolute inset-48 rounded-full border border-red-500/15" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-64 -left-60 -z-10 size-[780px] rounded-full border border-white/10"
      >
        <div className="absolute inset-16 rounded-full border border-red-500/20" />
        <div className="absolute inset-32 rounded-full border border-white/10" />
        <div className="absolute inset-48 rounded-full border border-red-500/15" />
      </div>

      {/* Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between py-7">
        <Link
          href="/"
          className="text-xl font-black tracking-[-.05em]"
        >
          BIGGER&apos;S{" "}
          <span className="text-[#ff2233]">
            YARD
          </span>

          <span className="ml-2 text-[9px] font-bold uppercase tracking-[.18em] text-white/40">
            Admin
          </span>
        </Link>

        <Link
          href="/"
          className="text-xs font-semibold text-white/55 transition hover:text-white"
        >
          Back to website
        </Link>
      </header>

      {/* Login content */}
      <section className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center pb-20 pt-12">

        {/* Icon */}
        <div className="mb-6 flex size-14 items-center justify-center rounded-2xl border border-red-500/40 bg-red-500/10 text-[#ff3948]">
          <ShieldCheck size={26} />
        </div>

        {/* Subtitle */}
        <div className="mb-3 text-[11px] font-black uppercase tracking-[.25em] text-[#ff3948]">
          Restricted access · Christmas 2026
        </div>

        {/* Title */}
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
          Command{" "}
          <span className="text-[#ff2233]">
            Centre.
          </span>
        </h1>

        <p className="mt-4 text-sm leading-7 text-white/55">
          Sign in using your authorised
          administrator account. Guest and officer
          accounts cannot access this area.
        </p>

        {/* Login form */}
        <form
          className="mt-9 space-y-5 rounded-[28px] border border-white/10 bg-white/[.055] p-6 shadow-2xl backdrop-blur-xl sm:p-8"
          onSubmit={signIn}
        >

          {/* Email */}
          <label className="block text-xs font-bold text-white/80">
            Admin email

            <div className="relative mt-2">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                size={18}
              />

              <input
                required
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="admin@example.com"
                disabled={busy}
                className="w-full rounded-xl border border-white/15 bg-black/40 py-4 pl-12 pr-4 text-sm text-white outline-none placeholder:text-white/25 focus:border-red-500 disabled:opacity-60"
              />
            </div>
          </label>

          {/* Password */}
          <label className="block text-xs font-bold text-white/80">
            Password

            <div className="relative mt-2">
              <LockKeyhole
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                size={18}
              />

              <input
                required
                type={
                  show ? "text" : "password"
                }
                autoComplete="current-password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                disabled={busy}
                className="w-full rounded-xl border border-white/15 bg-black/40 py-4 pl-12 pr-12 text-sm text-white outline-none placeholder:text-white/25 focus:border-red-500 disabled:opacity-60"
              />

              <button
                type="button"
                aria-label={
                  show
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShow((value) => !value)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
              >
                {show ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </label>

          {/* Error message */}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs leading-6 text-red-200"
            >
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={
              busy ||
              checking ||
              !email.trim() ||
              !password
            }
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ed1025] px-6 py-4 text-sm font-black text-white transition hover:bg-[#c9081b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {checking ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />
                Checking session...
              </>
            ) : busy ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />
                Signing in...
              </>
            ) : (
              <>
                Enter admin portal
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* Security note */}
        <p className="mt-7 text-center text-xs text-white/30">
          Protected by Supabase authentication and
          server-side role checks.
        </p>
      </section>
    </main>
  );
}
