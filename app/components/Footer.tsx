import Image from "next/image";

export default function Footer() {
  return (
    <footer className="flex flex-col items-center gap-3.5 bg-[#f7f7f7] px-5 py-[45px] text-center">
      <Image src="/images/logo.jpeg" alt="Bigger's Yard" width={64} height={64} className="rounded-full" />
      <p className="font-extrabold text-yard-black">Hospitality and Networking.</p>
      <span className="text-xs text-[#777]">© 2026 Bigger&apos;s Yard. All rights reserved.</span>
    </footer>
  );
}
