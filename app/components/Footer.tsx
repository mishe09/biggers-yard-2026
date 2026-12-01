
import Image from "next/image";


const socialClass =
  "group flex h-12 w-12 items-center justify-center " +
  "rounded-full border-2 border-[#FF0000] " +
  "bg-white text-[#FF0000] " +
  "transition-colors duration-300 " +
  "hover:!border-[#FF0000] hover:!bg-[#FF0000] " +
  "hover:!text-white " +
  "[&_svg]:text-[#FF0000] " +
  "hover:[&_svg]:!text-white " +
  "focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 " +
  "focus-visible:outline-[#FF0000]";

export default function Footer() {
  return (
    <footer className="flex flex-col items-center gap-3.5 bg-[#f7f7f7] px-5 py-[45px] text-center">
      <Image
        src="/images/logo.jpeg"
        alt="Bigger's Yard"
        width={64}
        height={64}
        className="rounded-full"
      />

      <p className="font-extrabold text-yard-black">
        Hospitality and Networking.
      </p>

      {/* CONTACT US */}
      <div className="mt-3 flex flex-col items-center gap-4">
        <h3 className="text-sm font-extrabold text-[#111111]">
          Connect With Us
        </h3>

        {/* SOCIAL MEDIA ICONS */}
        <div className="flex items-center justify-center gap-5">

          {/* INSTAGRAM */}
          <a
            href="https://www.instagram.com/biggers.yard"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Bigger's Yard Instagram"
            className={socialClass}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect
                x="2"
                y="2"
                width="20"
                height="20"
                rx="5"
              />
              <circle cx="12" cy="12" r="4" />
              <circle
                cx="18"
                cy="6"
                r="1"
                fill="currentColor"
                stroke="none"
              />
            </svg>
          </a>

          {/* FACEBOOK */}
          <a
            href="https://www.facebook.com/profile.php?id=61576389074079"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Bigger's Yard Facebook"
            className={socialClass}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.25.2 2.25.2v2.47H15.2c-1.25 0-1.64.78-1.64 1.58V12h2.79l-.45 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
            </svg>
          </a>

          {/* TIKTOK */}
          {/* Replace this URL with the TikTok profile link. */}
          <a
            href="https://www.facebook.com/profile.php?id=61576389074079"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Bigger's Yard TikTok"
            className={socialClass}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M16.7 2h-3.3v13.4a3 3 0 1 1-2.6-3V9.1A6.3 6.3 0 1 0 16.7 15V8.2c1.5 1.1 3.3 1.7 5.3 1.7V6.6c-3-.1-5.1-1.9-5.3-4.6Z" />
            </svg>
          </a>
        </div>

        {/* WHATSAPP CONTACT */}
        <a
          href="https://wa.me/2347014783017"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact Bigger's Yard on WhatsApp"
          className="flex items-center gap-2 text-sm font-bold text-[#8B0000] transition-colors hover:text-[#FF0000]"
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z" />
            <path d="M9 9.5c.5 2.4 2.1 4 4.5 4.5l1.5-1 2 1.2c-.6 1.6-2 2.2-3.5 1.9-3.4-.7-5.9-3.2-6.6-6.6-.3-1.5.3-2.9 1.9-3.5l1.2 2-1 1.5Z" />
          </svg>

          WhatsApp: 07014783017
        </a>
      </div>

      {/* COPYRIGHT */}
      <span className="mt-3 text-xs text-[#777]">
        © 2026 Bigger&apos;s Yard. All rights reserved.
      </span>
    </footer>
  );
}
