import Image from "next/image";
import { ArrowRight, CalendarDays, MapPin, Ticket } from "lucide-react";
import { event, orbitImages } from "@/lib/site-data";

function ChristmasHeading() {
  return (
    <h1 className="m-0 text-[clamp(2.5rem,4vw,4.25rem)] leading-[1.08] font-black tracking-[-0.06em] max-[1050px]:text-[clamp(2.5rem,4.1vw,3.6rem)] max-[850px]:text-[clamp(2.5rem,7vw,4rem)] max-[600px]:text-[clamp(2rem,8.5vw,3rem)] max-[370px]:text-[1.95rem]">
      <span className="block whitespace-nowrap">
        <span className="relative inline-block">
          Christmas
          <Image src="/images/cap.avif" alt="" width={100} height={100} priority className="yard-santa-cap" />
        </span>
        <span className="ml-[0.18em]">at</span>
      </span>
      <span className="mt-[7px] table whitespace-nowrap rounded-[14px] bg-yard-red px-[17px] pt-[9px] pb-[13px] font-black italic tracking-[-0.07em] text-white max-[600px]:mt-[6px] max-[600px]:rounded-xl max-[600px]:px-3 max-[600px]:pt-2 max-[600px]:pb-[11px]">
        Bigger&apos;s Yard
      </span>
    </h1>
  );
}

function HeroVisual() {
  return (
    <div className="relative isolate mx-auto aspect-square w-full max-w-[530px] max-[850px]:max-w-[460px]">
      <div className="absolute inset-[12%] -z-10 rounded-full bg-[#f1f1f1]" />
      <div className="absolute inset-[5%] rounded-full border-[1.5px] border-dashed border-[#bbb]" />
      <div className="absolute inset-[14%_12%] z-[2] overflow-hidden rounded-full border-[6px] border-white shadow-[0_18px_50px_#0002] max-[600px]:border-[5px]">
        <Image src="/images/hero.jpeg" alt="Guests enjoying a previous Bigger's Yard edition" fill priority sizes="(max-width: 850px) 85vw, 45vw" className="object-cover object-center" />
      </div>
      <div className="yard-photo-orbit pointer-events-none absolute inset-0 z-[3]">
        {orbitImages.map((photo, index) => (
          <div key={photo} className={`yard-orbit-item yard-orbit-${index + 1} absolute aspect-square w-[17%]`}>
            <div className="yard-orbit-image relative h-full w-full overflow-hidden rounded-full border-4 border-white shadow-[0_5px_18px_#0003] max-[600px]:border-[3px]">
              <Image src={photo} alt="" fill sizes="110px" className="object-cover" />
            </div>
          </div>
        ))}
      </div>
      <span className="pointer-events-none absolute top-[6%] right-[13%] z-[4] h-3 w-3 rounded-full bg-[#e52329]" />
      <span className="pointer-events-none absolute right-[10%] bottom-[12%] z-[4] h-[9px] w-[9px] rounded-full bg-[#555]" />
      <span className="pointer-events-none absolute top-[20%] left-[7%] z-[4] h-4 w-4 rounded-full border-2 border-[#e52329]" />
      <span className="pointer-events-none absolute bottom-[10%] left-[15%] z-[4] h-2.5 w-2.5 rounded-full bg-[#aaa]" />
    </div>
  );
}

export default function Hero() {
  return (
    <section id="home" className="relative isolate overflow-hidden bg-white">
      <span aria-hidden="true" className="pointer-events-none absolute top-[14%] -left-[30px] h-[75px] w-[75px] rounded-full border border-[#ddd]" />
      <span aria-hidden="true" className="pointer-events-none absolute top-[12%] right-[4%] h-3 w-3 rounded-full bg-[#e52329]" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-[25%] left-[5%] h-[22px] w-[22px] rounded-full border-2 border-[#ddd]" />

      <div className="relative z-[2] mx-auto grid max-w-[1280px] grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center gap-[34px] px-[35px] pt-5 pb-[98px] max-[1050px]:gap-[18px] max-[1050px]:px-[22px] max-[850px]:grid-cols-1 max-[850px]:gap-[30px] max-[850px]:px-[22px] max-[850px]:pt-[72px] max-[850px]:pb-[105px] max-[600px]:gap-6 max-[600px]:px-[18px] max-[600px]:pt-[67px] max-[600px]:pb-[90px]">
        <div className="relative z-[5] min-w-0 max-[850px]:order-1">
          <ChristmasHeading />
          <div className="mt-[17px] flex items-center gap-2.5 text-[clamp(1.05rem,1.8vw,1.35rem)] font-black tracking-[-0.025em] max-[600px]:mt-3.5 max-[600px]:text-[1.05rem]">
            <MapPin size={23} strokeWidth={2.7} className="shrink-0 text-yard-red" aria-hidden="true" />
            <span>{event.city}</span>
          </div>
          <div className="mt-6 flex items-center gap-5 max-[600px]:mt-5 max-[600px]:grid max-[600px]:grid-cols-[minmax(0,0.9fr)_1px_minmax(0,1.1fr)] max-[600px]:gap-[9px]">
            <div className="flex min-w-0 items-center gap-2.5 max-[600px]:gap-1.5">
              <CalendarDays size={23} strokeWidth={2.5} className="shrink-0 text-yard-red max-[600px]:h-[18px] max-[600px]:w-[18px]" aria-hidden="true" />
              <div>
                <strong className="block text-base leading-[1.35] font-black tracking-[-0.02em] max-[600px]:text-[0.81rem] max-[370px]:text-[0.76rem]">December 25</strong>
                <span className="mt-[3px] block text-[0.8rem] font-semibold text-[#555] max-[600px]:text-[0.69rem]">Friday, 2026</span>
              </div>
            </div>
            <div className="h-[43px] w-px shrink-0 bg-[#999] max-[600px]:h-[42px]" aria-hidden="true" />
            <div className="flex min-w-0 items-center gap-2.5 max-[600px]:gap-1.5">
              <MapPin size={25} strokeWidth={2.5} className="shrink-0 text-yard-red max-[600px]:h-[18px] max-[600px]:w-[18px]" aria-hidden="true" />
              <div>
                <strong className="block text-base leading-[1.35] font-black tracking-[-0.02em] max-[600px]:text-[0.81rem] max-[370px]:text-[0.76rem]">{event.venue}</strong>
                <span className="mt-[3px] block text-[0.8rem] font-semibold text-[#555] max-[600px]:text-[0.69rem]">{event.city}</span>
              </div>
            </div>
          </div>
          <a href="/register" className="mt-[27px] inline-flex min-h-[54px] items-center justify-center gap-3 rounded-full bg-[#090909] px-6 py-[15px] text-center text-sm font-extrabold text-white no-underline transition hover:-translate-y-0.5 hover:shadow-lg max-[600px]:mt-6 max-[600px]:min-h-[52px] max-[600px]:w-full max-[600px]:gap-[9px] max-[600px]:px-2.5 max-[600px]:py-[13px] max-[600px]:text-[13px]">
            <Ticket size={21} className="shrink-0 text-white" aria-hidden="true" />
            <span>Register &amp; Book Tickets</span>
            <ArrowRight size={21} className="shrink-0 text-white" aria-hidden="true" />
          </a>
        </div>
        <div className="relative min-w-0 self-center max-[850px]:order-2"><HeroVisual /></div>
      </div>

      <div className="pointer-events-none absolute bottom-[-1px] left-0 z-[3] h-[65px] w-full text-yard-black max-[600px]:h-[50px]" aria-hidden="true">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="block h-full w-full">
          <path d="M0 42 C200 120 340 25 570 55 C800 95 1030 5 1220 40 C1320 55 1390 65 1440 50 L1440 100 L0 100 Z" fill="currentColor" />
        </svg>
      </div>
    </section>
  );
}
