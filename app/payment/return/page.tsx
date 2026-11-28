
"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

function PaymentReturnContent() {
  const params = useSearchParams();
  const reference = params.get("reference") || params.get("trxref") || "";
  const [status, setStatus] = useState("Checking your payment securely...");
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    if (!reference) { setStatus("No payment reference found. Please log in to check your ticket."); return; }
    let cancelled = false;
    fetch("/api/paystack/verify", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
    }).then(async response => {
      const result = await response.json();
      if (cancelled) return;
      if (!response.ok) { setStatus(result.error || "Payment verification failed. Please log in and try again."); return; }
      if (!result.paid) { setStatus("Payment has not been confirmed. If you paid, check again later or contact the organiser."); return; }
      setPaid(true); setStatus("Payment confirmed. Your QR ticket has been issued. Check your email and log in.");
    }).catch(() => { if (!cancelled) setStatus("We could not check the payment. Please log in or contact the organiser."); });
    return () => { cancelled = true; };
  }, [reference]);
  return <main className="min-h-screen bg-white text-[#111]"><Navbar />
    <section className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-3xl font-black">{paid ? "Payment successful" : "Payment status"}</h1>
      <p role="status" className="mt-6 text-[#555]">{status}</p>
      <a
  href="/login"
  className="relative z-20 mt-8 inline-block rounded-full bg-[#FF0000] px-7 py-4 font-bold text-white"
  style={{
    backgroundColor: "#FF0000",
    color: "#FFFFFF",
    pointerEvents: "auto",
    cursor: "pointer",
  }}
>
  Login to Your Account
</a>
    </section><Footer /></main>;
}

export default function PaymentReturn() {
  return <Suspense fallback={<p className="p-8 text-center">Checking payment...</p>}><PaymentReturnContent /></Suspense>;
}
