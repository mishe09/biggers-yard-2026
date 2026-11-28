import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import RegistrationForm from "../components/RegistrationForm";

export const metadata: Metadata = {
  title: "Register & Book Tickets | Bigger's Yard",
  description: "Join Bigger's Yard for Christmas 2026 in Makurdi. Register and continue to secure ticket checkout.",
};

export default function RegisterPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-white">
      <Navbar />
      <section className="relative isolate overflow-hidden px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-10 lg:pb-28">
        {/* Soft circles used throughout the Bigger's Yard design. */}
        <span aria-hidden="true" className="pointer-events-none absolute -left-12 top-[16%] -z-10 size-40 rounded-full border border-[#e9e9e9]" />
        <span aria-hidden="true" className="pointer-events-none absolute right-[3%] top-10 -z-10 size-4 rounded-full bg-yard-red" />
        <span aria-hidden="true" className="pointer-events-none absolute -right-16 bottom-[18%] -z-10 size-48 rounded-full border border-[#e5e5e5]" />
        <span aria-hidden="true" className="pointer-events-none absolute left-[10%] bottom-12 -z-10 size-3 rounded-full bg-yard-red" />

        <div className="mx-auto max-w-[1250px]">
          <Link href="/" className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-[#444] transition hover:text-yard-red"><ArrowLeft size={16} />Back to home</Link>
          <div className="mb-9 text-center lg:mb-11">
            <div className="mb-3 flex items-center justify-center gap-4"><span className="h-px w-12 bg-[#222]" /><span className="text-xs font-black tracking-[0.35em] text-yard-red">The CHRISTMAS RENDEZVOUS</span><span className="h-px w-12 bg-[#222]" /></div>
            <h1 className="text-[clamp(2.15rem,4.7vw,4rem)] font-black leading-[1.1] tracking-[-0.055em] text-yard-black">Your spot at <span className="text-yard-red">Bigger&apos;s Yard.</span></h1>
            <p className="mx-auto mt-3 max-w-[590px] text-sm leading-7 text-[#656565] sm:text-base">Good people, great memories. Register below and join us this Christmas.</p>
          </div>

          <div className="grid overflow-hidden rounded-[28px] border border-[#eaeaea] bg-white shadow-[0_25px_85px_rgba(0,0,0,0.08)] lg:grid-cols-[0.85fr_1.15fr]">
            {/* Visual first on mobile, left on desktop. */}
            <div className="relative isolate min-h-[405px] overflow-hidden bg-black sm:min-h-[490px] lg:min-h-full">
              <Image src="/images/christmas-ball.jpg" alt="A red Christmas ornament glowing against a black background" fill priority sizes="(max-width: 1023px) 100vw, 42vw" className="object-cover object-center" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/70" />
              {/* Sticker logo, top left; smaller on phones. */}
              <div className="absolute z-20 left-4 top-4 size-[62px] rotate-[-9deg] overflow-hidden rounded-full border-[3px] border-white bg-white shadow-[0_10px_28px_rgba(0,0,0,0.3)] sm:left-7 sm:top-7 sm:size-[88px]">
                <Image src="/images/yard-sticker.jpeg" alt="Bigger's Yard logo sticker" fill sizes="100px" className="object-cover" />
              </div>
              <div className="absolute bottom-8 left-7 right-7 text-white sm:bottom-12 sm:left-10 sm:right-10">
                <p className="mb-3 inline-flex items-center gap-2 text-xs font-black tracking-[0.22em] text-white/80"><Sparkles size={17} className="text-yard-red" /> CHRISTMAS RENDEZVOUS</p>
                <h2 className="max-w-md text-[clamp(2.1rem,3.9vw,3.75rem)] font-black leading-[1.08] tracking-[-0.05em]">We can&apos;t wait <br />to see <span className="text-[#ff5252]">you.</span></h2>
                <p className="mt-4 max-w-sm text-sm leading-7 text-white/85 sm:text-base">A day for laughter, music, friends, and memories that stay with you.</p>
                <div className="mt-6 h-[3px] w-16 bg-yard-red" />
              </div>
            </div>

            <div className="px-5 py-9 sm:px-9 sm:py-11 xl:px-12 xl:py-12">
              <div className="mb-8"><p className="mb-2 text-xs font-black tracking-[0.23em] text-yard-red">LET&apos;S GET YOU IN</p><h2 className="text-[clamp(1.7rem,2.7vw,2.35rem)] font-black tracking-[-0.05em] text-yard-black">Registration &amp; tickets</h2><p className="mt-2 text-sm leading-6 text-[#777]">Fields marked <span className="font-bold text-yard-red">*</span> are required.</p></div>
              <RegistrationForm />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
