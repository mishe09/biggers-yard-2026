"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

type TicketData = { hasTicket: boolean; ticketId?: string; qr?: string; checkedIn?: boolean; error?: string };
export default function MyTicket() {
  const [data, setData] = useState<TicketData | null>(null);
  useEffect(() => {
    fetch("/api/ticket/mine").then(async r => {
      const result = await r.json();
      setData(r.ok ? result : { hasTicket: false, error: result.error || "Cannot load ticket" });
    }).catch(() => setData({ hasTicket: false, error: "Network error" }));
  }, []);
  return <main className="min-h-screen bg-white text-[#111]"><Navbar />
    <section className="mx-auto max-w-xl px-5 py-16 text-center">
      <h1 className="text-3xl font-black">My Bigger&apos;s Yard Ticket</h1>
      {!data ? <p className="mt-5">Loading ticket...</p> : data.error ? <p role="alert" className="mt-5 text-red-700">{data.error}</p> :
        !data.hasTicket ? <><p className="mt-5">No verified ticket found for this account.</p>
          <Link href="/payment" className="mt-7 inline-block rounded-full bg-[#FF0000] px-6 py-3 font-bold text-white">Complete Payment</Link></> :
        <div className="mt-8 rounded-2xl border border-gray-200 p-6">
          <p className="font-bold">25 December 2026 · BSU Staff Quarters, Makurdi</p>
          <p className="mt-2 text-sm">{data.checkedIn ? "Already checked in" : "Ticket active — not checked in"}</p>
          {/* Data URI is server-generated from the authenticated guest's ticket. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={data.qr} alt="Your personal QR ticket" className="mx-auto mt-6 w-64 max-w-full" />
          <a href={data.qr} download="biggers-yard-ticket.png" className="mt-6 inline-block rounded-full bg-[#FF0000] px-6 py-3 font-bold text-white">Download QR Ticket</a>
        </div>}
      <p className="mt-8"><Link href="/portal" className="text-sm font-bold text-[#FF0000]">Back to guest portal</Link></p>
    </section><Footer /></main>;
}
