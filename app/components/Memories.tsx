"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Images, Ticket } from "lucide-react";
import { editions } from "@/lib/site-data";

export default function Memories() {
  const galleryRef = useRef<HTMLDivElement>(null);

  function slide(direction: -1 | 1) {
    const gallery = galleryRef.current;
    const card = gallery?.querySelector<HTMLElement>("[data-memory-card]");
    if (!gallery || !card) return;
    const gap = Number.parseFloat(window.getComputedStyle(gallery).gap) || 20;
    gallery.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: "smooth" });
  }

  return (
    <section id="memories" className="relative w-full overflow-hidden bg-yard-paper px-5 pt-5 pb-[105px] max-[768px]:px-0 max-[768px]:pt-[65px] max-[768px]:pb-[75px]">
      <div className="mx-auto max-w-[1150px] text-center">
        <div className="mx-auto mb-[21px] flex h-[62px] w-[62px] items-center justify-center rounded-full border-[1.5px] border-yard-red bg-[rgba(255,0,0,0.045)] text-yard-red max-[768px]:mb-[18px] max-[768px]:h-[55px] max-[768px]:w-[55px]">
          <Images size={29} strokeWidth={1.8} aria-hidden="true" />
        </div>
        <div className="mb-5 flex items-center justify-center gap-[27px] max-[768px]:mb-[17px] max-[768px]:gap-[13px]">
          <span className="h-[1.5px] w-[90px] bg-yard-black max-[768px]:w-[45px]" />
          <span className="text-sm font-black tracking-[0.42em] text-yard-black max-[768px]:text-[11px] max-[768px]:tracking-[0.3em]">MEMORIES</span>
          <span className="h-[1.5px] w-[90px] bg-yard-black max-[768px]:w-[45px]" />
        </div>
        <h2 className="mx-auto text-[clamp(2rem,4.3vw,3.8rem)] leading-[1.12] font-black tracking-[-0.055em] text-yard-black max-[768px]:max-w-[450px] max-[768px]:px-5 max-[768px]:text-[clamp(2rem,7.5vw,2.8rem)]">Relive the Last Three Editions</h2>
        <p className="mx-auto mt-[17px] max-w-[700px] text-[clamp(0.95rem,1.5vw,1.15rem)] leading-[1.55] text-[#333] max-[768px]:px-[22px] max-[768px]:text-sm">
          From epic games to great music and new friendships,<br className="max-[768px]:hidden" /> each edition of Bigger&apos;s Yard brought something special.
        </p>

        <div ref={galleryRef} className="mt-[65px] flex items-start justify-center gap-[30px] px-3 max-[950px]:gap-5 max-[768px]:mt-9 max-[768px]:snap-x max-[768px]:snap-mandatory max-[768px]:scroll-px-[11vw] max-[768px]:items-center max-[768px]:justify-start max-[768px]:overflow-x-auto max-[768px]:px-[11vw] max-[768px]:pt-[15px] max-[768px]:pb-5 by-gallery-scroll">
          {editions.map((edition, index) => (
            <article key={edition.title} data-memory-card className={`relative flex min-w-0 max-w-[335px] flex-1 flex-col items-center transition-transform duration-300 hover:z-[5] hover:-translate-y-[9px] hover:rotate-0 max-[768px]:mt-0 max-[768px]:max-w-[340px] max-[768px]:flex-[0_0_78vw] max-[768px]:snap-center max-[768px]:transform-none ${index === 0 ? "mt-[38px] -rotate-[10deg]" : index === 1 ? "-rotate-[2deg]" : "mt-[38px] rotate-[10deg]"}`}>
              <div className="group relative h-[215px] w-full overflow-hidden rounded-3xl shadow-[0_9px_30px_rgba(0,0,0,0.1)] transition-shadow duration-300 hover:shadow-[0_18px_38px_rgba(0,0,0,0.17)] max-[950px]:h-[180px] max-[768px]:h-[230px] max-[768px]:rounded-[20px] max-[400px]:h-[200px]">
                <Image src={edition.image} alt={edition.title} fill sizes="(max-width: 768px) 78vw, 32vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.06]" />
              </div>
              <span className="mt-[13px] inline-flex items-center justify-center whitespace-nowrap rounded-full border-[1.5px] border-yard-black bg-yard-paper px-[21px] py-[9px] text-[15px] leading-[1.1] font-black text-yard-black max-[950px]:px-3.5 max-[950px]:py-2 max-[950px]:text-[13px] max-[768px]:mt-[15px] max-[768px]:px-[18px] max-[768px]:py-2.5 max-[768px]:text-sm">
                {edition.title}
              </span>
            </article>
          ))}
        </div>

        {/* Only visible on mobile; the photo strip is also swipeable. */}
        <div className="mt-3 hidden items-center justify-center gap-[18px] max-[768px]:flex">
          <button type="button" aria-label="Previous memory" onClick={() => slide(-1)} className="flex h-[46px] w-[46px] items-center justify-center rounded-full border-2 border-yard-red text-yard-red transition active:bg-yard-red active:text-white"><ChevronLeft size={24} /></button>
          <button type="button" aria-label="Next memory" onClick={() => slide(1)} className="flex h-[46px] w-[46px] items-center justify-center rounded-full border-2 border-yard-red text-yard-red transition active:bg-yard-red active:text-white"><ChevronRight size={24} /></button>
        </div>

        <div className="pointer-events-none relative mx-auto -mt-[3px] h-[100px] w-full text-[#777] max-[768px]:hidden" aria-hidden="true">
          <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className="block h-full w-full">
            <path d="M 10 110 Q 500 -100 990 110" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
          </svg>
        </div>
        <p className="mx-auto mt-[15px] max-w-[700px] font-serif text-[clamp(1.25rem,2.5vw,1.8rem)] leading-[1.4] font-medium italic text-yard-black max-[768px]:mt-[22px] max-[768px]:px-5 max-[768px]:text-[1.3rem]">
          Games, music, food, drinks, and memories —<br /> all at Bigger&apos;s Yard.
        </p>
        <a href="/register" className="mt-9 inline-flex items-center justify-center gap-4 rounded-full bg-[#0a0a0a] px-7 py-[19px] text-base font-extrabold text-white no-underline transition hover:-translate-y-0.5 hover:shadow-lg max-[768px]:mt-[27px] max-[768px]:gap-2.5 max-[768px]:px-[19px] max-[768px]:py-4 max-[768px]:text-[13px] max-[400px]:px-3.5 max-[400px]:py-[15px] max-[400px]:text-xs">
          <Ticket size={23} className="shrink-0 text-white" aria-hidden="true" />
          <span>Register &amp; Book Tickets</span>
          <ArrowRight size={23} className="shrink-0 text-white" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
