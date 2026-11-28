import { ChevronDown, CircleHelp } from "lucide-react";
import { event } from "@/lib/site-data";

const faqs = [
  { question: "When is Bigger's Yard?", answer: `${event.date}.` },
  { question: "Where is the event?", answer: `${event.venue}, ${event.city}.` },
  { question: "How will I receive my ticket?", answer: "After payment confirmation, you will receive a personal QR ticket that you can save on your phone." },
];

export default function FAQ() {
  return (
    <section id="faq" className="w-full bg-yard-cream px-5 pt-[90px] pb-[105px] max-[600px]:pt-[70px] max-[600px]:pb-[85px]">
      <div className="mx-auto max-w-[850px] text-center">
        <div className="mx-auto mb-[22px] flex h-[65px] w-[65px] items-center justify-center rounded-full border-[1.5px] border-yard-red text-yard-red max-[600px]:mb-[18px] max-[600px]:h-[55px] max-[600px]:w-[55px]">
          <CircleHelp size={31} strokeWidth={1.8} aria-hidden="true" />
        </div>
        <div className="mb-[17px] flex items-center justify-center gap-5 max-[600px]:gap-[13px]">
          <span className="h-[1.5px] w-[65px] bg-yard-black max-[600px]:w-[45px]" />
          <span className="text-[13px] font-black tracking-[0.35em] text-yard-black">FAQ</span>
          <span className="h-[1.5px] w-[65px] bg-yard-black max-[600px]:w-[45px]" />
        </div>
        <h2 className="m-0 text-[clamp(2.1rem,4.5vw,3.6rem)] leading-[1.12] font-black tracking-[-0.055em] text-yard-black max-[600px]:text-[2.15rem]">Frequently Asked Questions</h2>
        <p className="mx-auto mt-[15px] text-base leading-[1.6] text-[#555] max-[600px]:text-sm">Everything you need to know before joining us.</p>
        <div className="mt-[45px] text-left max-[600px]:mt-8">
          {faqs.map(({ question, answer }, index) => (
            <details key={question} className={`group border-b border-[#BDB5AA] ${index === 0 ? "border-t" : ""}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-[18px] px-1 py-6 text-[17px] font-extrabold text-yard-black marker:content-none max-[600px]:px-0.5 max-[600px]:py-[21px] max-[600px]:text-[15px] [&::-webkit-details-marker]:hidden">
                <span>{question}</span>
                <ChevronDown size={22} className="shrink-0 text-yard-red transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
              </summary>
              <p className="m-0 pr-[35px] pb-[23px] pl-1 text-[15px] leading-[1.8] text-[#555] max-[600px]:pr-[25px] max-[600px]:pb-5 max-[600px]:pl-0.5 max-[600px]:text-sm">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
