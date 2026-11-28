import Image from "next/image";
import { UsersRound } from "lucide-react";

export default function About() {
  return (
    <section id="about" className="w-full bg-yard-paper px-5 pt-[90px] pb-[115px] max-[768px]:pt-[75px] max-[768px]:pb-[85px] max-[600px]:py-[55px]">
      <div className="mx-auto max-w-[1120px] text-center">
        <div className="mx-auto mb-[22px] flex h-[65px] w-[65px] items-center justify-center rounded-full border-[1.5px] border-yard-red text-yard-red max-[768px]:mb-[18px] max-[768px]:h-[55px] max-[768px]:w-[55px]">
          <UsersRound size={30} strokeWidth={1.8} aria-hidden="true" />
        </div>
        <div className="mb-5 flex items-center justify-center gap-5 max-[768px]:mb-[18px] max-[768px]:gap-[13px]">
          <span className="h-[1.5px] w-[65px] bg-yard-black max-[768px]:w-[45px]" />
          <span className="text-[13px] font-black tracking-[0.35em] text-yard-black">ABOUT</span>
          <span className="h-[1.5px] w-[65px] bg-yard-black max-[768px]:w-[45px]" />
        </div>
        <h2 className="m-0 text-[clamp(2.2rem,4.7vw,3.8rem)] leading-[1.12] font-black tracking-[-0.055em] text-yard-black max-[768px]:text-[clamp(2rem,8vw,2.75rem)]">
          More Than a Party.<br /><span className="text-yard-red">It&apos;s Our Tradition.</span>
        </h2>

        <div className="mt-[65px] grid grid-cols-[1fr_0.92fr] items-center gap-[clamp(30px,6vw,85px)] text-left max-[900px]:gap-[35px] max-[768px]:mt-[50px] max-[768px]:grid-cols-1 max-[768px]:gap-6">
          <div className="relative pr-[22px] pb-[25px] max-[768px]:mx-auto max-[768px]:w-full max-[768px]:max-w-[500px] max-[768px]:pr-2.5 max-[768px]:pb-5 max-[768px]:pl-[5px]">
            <div className="relative aspect-[1.16] w-full rotate-[-2deg] overflow-hidden rounded-xl shadow-[0_22px_45px_rgba(40,25,10,0.18)] max-[768px]:aspect-[1.25] max-[768px]:rotate-[-1.5deg]">
              <Image src="/images/memory-1.jpeg" alt="Friends celebrating at Bigger's Yard" fill sizes="(max-width: 768px) 90vw, 45vw" className="object-cover transition-transform duration-500 hover:scale-105" />
            </div>
            <div className="absolute -top-[25px] -right-2 z-[3] flex h-[108px] w-[108px] rotate-12 flex-col items-center justify-center rounded-full border-[5px] border-yard-paper bg-yard-red text-white shadow-[0_9px_20px_rgba(0,0,0,0.12)] max-[900px]:h-[90px] max-[900px]:w-[90px] max-[768px]:-top-5 max-[768px]:h-[85px] max-[768px]:w-[85px] max-[768px]:border-4 max-[380px]:h-[75px] max-[380px]:w-[75px]">
              <span className="text-xs font-extrabold tracking-[0.15em]">EST.</span>
              <strong className="text-[30px] leading-[1.2] font-black max-[900px]:text-[25px] max-[768px]:text-2xl max-[380px]:text-[21px]">2023</strong>
            </div>
            <span className="mt-[22px] ml-3.5 block text-[10px] font-black tracking-[0.25em] text-[#695542] max-[768px]:mt-[18px]">THE BIGGER&apos;S YARD STORY</span>
          </div>

          <div className="relative isolate py-[35px] max-[768px]:mx-auto max-[768px]:w-full max-[768px]:max-w-[500px] max-[768px]:pt-[25px] max-[768px]:pb-0">
            <span aria-hidden="true" className="pointer-events-none absolute -top-[45px] -right-[5px] -z-10 text-[clamp(7rem,13vw,12rem)] leading-none font-black tracking-[-0.09em] text-[rgba(75,45,20,0.065)] max-[768px]:-top-[15px] max-[768px]:right-0 max-[768px]:text-[8rem]">2023</span>
            <span className="mb-[17px] inline-block text-xs font-black tracking-[0.18em] text-yard-red">HOW IT ALL STARTED</span>
            <h3 className="mb-[25px] text-[clamp(2rem,3.3vw,3.1rem)] leading-[1.13] font-black tracking-[-0.05em] text-yard-black max-[768px]:text-[clamp(2rem,7.5vw,2.8rem)]">
              One Yard.<br /><span className="font-serif font-medium italic tracking-[-0.045em]">Endless Memories.</span>
            </h3>
            <p className="mb-[19px] max-w-[460px] text-base leading-[1.85] text-[#40352B] max-[768px]:text-[15px] max-[768px]:leading-[1.8]">What started in 2023 has become a Christmas tradition in Makurdi.</p>
            <p className="mb-[19px] max-w-[460px] text-base leading-[1.85] text-[#40352B] max-[768px]:text-[15px] max-[768px]:leading-[1.8]">Bigger&apos;s Yard is where friends come together for music, games, laughter, and moments worth remembering.</p>
            <div className="mt-[35px] flex items-center gap-[13px] max-[768px]:mt-[25px]">
              <span className="h-[3px] w-[42px] shrink-0 bg-yard-red" />
              <span className="text-[11px] font-black tracking-[0.14em] text-[#5E4836] max-[380px]:text-[9px]">GOOD PEOPLE. GREAT MEMORIES.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
