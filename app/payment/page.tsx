"use client";
import { useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function PaymentPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function startCheckout() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/paystack/initialize", { method: "POST" });
      const result = await response.json();
      if (!response.ok || typeof result.authorization_url !== "string")
        throw new Error(result.error || "Could not start payment");
      window.location.assign(result.authorization_url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to start checkout");
      setBusy(false);
    }
  }
  return <main className="min-h-screen bg-white text-[#111111]">
    <Navbar />
    <section className="mx-auto max-w-xl px-5 py-20 text-center">
      <p className="font-bold uppercase tracking-widest text-[#FF0000]">Bigger&apos;s Yard Christmas 2026</p>
      <h1 className="mt-4 text-3xl font-black">Complete your ticket payment</h1>
      <p className="mt-4 text-[#555]">25 December 2026 · BSU Staff Quarters, Makurdi</p>
      <p className="mt-5 text-sm text-[#555]">Your registration is saved. Pay securely through Paystack. Your QR ticket is issued only after payment is verified.</p>
      <p className="mt-3 text-sm text-[#555]">The final ticket price is displayed on the Paystack checkout page before you pay.</p>
      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      <button onClick={startCheckout} disabled={busy}
        className="mt-8 w-full rounded-full px-6 py-4 font-bold text-white disabled:opacity-60"
        style={{ backgroundColor: "#FF0000" }}>{busy ? "Opening Paystack…" : "Pay Now with Paystack"}</button>
      <p className="mt-5 text-sm text-[#666]">Already paid? <Link href="/login" className="font-bold text-[#FF0000]">Log in</Link> to view your account.</p>
    </section><Footer /></main>;
}
