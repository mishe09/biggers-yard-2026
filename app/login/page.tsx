"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, LoaderCircle } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    createClient().auth.getUser().then(({ data }) => {
      if (!active) return;
      if (data.user) router.replace("/portal");
      else setChecking(false);
    }).catch(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [router]);

  const canLogin = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length > 0 && !busy;

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canLogin) return;
    setBusy(true);
    setError("");
    try {
      const { error: signInError } = await createClient().auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signInError) {
        throw new Error(signInError.message.toLowerCase().includes("email not confirmed")
          ? "Please confirm your email before logging in."
          : "Login failed. Check your email and password.");
      }
      router.replace("/portal");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not log in. Please try again.");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-white text-[#111111]">
      <Navbar />
      <section className="relative isolate overflow-hidden px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-48 top-2 -z-10 h-[600px] w-[600px] rounded-full border border-red-100">
          {[48, 96, 144, 192].map(n => <span key={n} className="absolute rounded-full border border-red-100" style={{ inset: n }} />)}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-56 -left-64 -z-10 h-[650px] w-[650px] rounded-full border border-red-100">
          {[48, 96, 144, 192].map(n => <span key={n} className="absolute rounded-full border border-red-100" style={{ inset: n }} />)}
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[520px] lg:max-w-[900px]">
          <div className="relative h-[250px] overflow-hidden rounded-[24px] bg-[#111111] sm:h-[310px] sm:rounded-[30px] lg:h-[380px]">
            <Image src="/images/login-photo.jpg" alt="Guests celebrating at Bigger's Yard" fill priority sizes="(max-width: 640px) 100vw, (max-width: 1023px) 520px, 900px" className="object-cover object-[center_42%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8 lg:p-10">
              <span className="mb-3 inline-block rounded-full border border-white/40 bg-white/10 px-3 py-1.5 text-[10px] font-black tracking-[.18em] text-white">BIGGER&apos;S YARD</span>
              <h1 className="text-[28px] font-black leading-tight tracking-tight sm:text-[36px]">Welcome back<span className="text-[#FF0000]">.</span></h1>
              <p className="mt-2 max-w-sm text-[13px] leading-6 text-white/90 sm:text-sm">Your ticket, the event preview, and your memories are waiting.</p>
            </div>
          </div>
          <div className="mx-auto mt-9 w-full max-w-[520px] sm:mt-11">
            <div className="mb-7 text-center">
              <p className="mb-2 text-[11px] font-black uppercase tracking-[.2em] text-[#FF0000]">YOUR ACCOUNT</p>
              <h2 className="text-[27px] font-black tracking-tight sm:text-[32px]">Login to your account</h2>
              <p className="mt-2 text-sm text-[#777777]">Enter the email and password you used when registering.</p>
            </div>
            {checking ? (
              <div role="status" className="flex items-center justify-center gap-2 py-10 text-sm text-[#666]"><LoaderCircle className="animate-spin text-[#FF0000]" size={18} /> Checking your account...</div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                <label className="block text-[13px] font-bold text-[#303030]">Email address
                  <span className="relative mt-2 block"><Mail size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#888]" />
                    <input type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={e => {setEmail(e.target.value); setError("");}} className="block w-full rounded-xl border border-[#dedede] bg-white py-4 pl-12 pr-4 text-sm text-[#111] outline-none focus:border-[#FF0000]" />
                  </span>
                </label>
                <label className="block text-[13px] font-bold text-[#303030]">Password
                  <span className="relative mt-2 block"><LockKeyhole size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#888]" />
                    <input type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="Enter your password" value={password} onChange={e => {setPassword(e.target.value); setError("");}} className="block w-full rounded-xl border border-[#dedede] bg-white py-4 pl-12 pr-12 text-sm text-[#111] outline-none focus:border-[#FF0000]" />
                    <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#777]">{showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}</button>
                  </span>
                </label>
                {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
                <button type="submit" disabled={!canLogin} style={{backgroundColor:canLogin ? "#FF0000":"#777777",color:"#FFFFFF"}} className="flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 text-sm font-extrabold disabled:cursor-not-allowed">
                  {busy ? <><LoaderCircle size={19} className="animate-spin"/> Logging in...</> : <>Login to Your Account <ArrowRight size={19}/></>}
                </button>
              </form>
            )}
            <div className="mt-8 border-t border-[#eee] pt-7 text-center">
              <p className="text-sm text-[#666]">Haven&apos;t registered yet?</p>
              <Link href="/register" className="mt-3 inline-flex items-center gap-2 text-sm font-extrabold text-[#FF0000] hover:underline">Register &amp; Book Tickets <ArrowRight size={17}/></Link>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
