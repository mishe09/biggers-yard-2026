


"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  LogIn,
  Menu,
  UserRound,
  Ticket,
  X,
} from "lucide-react";
import { navLinks } from "@/lib/site-data";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-50 bg-white">
      <div
        className="
          mx-auto flex min-h-[82px] max-w-[1280px]
          items-center justify-between gap-3
          px-[30px] py-2
          max-[1100px]:gap-2
          max-[1100px]:px-[18px]
          max-[850px]:min-h-[70px]
          max-[600px]:gap-1.5
          max-[600px]:px-2.5
        "
      >
        {/* LOGO */}
        <Link
          href="/#home"
          className="shrink-0"
          aria-label="Bigger's Yard home"
        >
          <Image
            src="/images/logo.jpeg"
            alt="Bigger's Yard logo"
            width={64}
            height={64}
            priority
            className="
              h-[62px] w-[62px] rounded-full
              border-[3px] border-yard-red object-contain
              max-[850px]:h-[50px]
              max-[850px]:w-[50px]
              max-[600px]:h-[40px]
              max-[600px]:w-[40px]
            "
          />
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Main navigation"
          className="
            flex items-center gap-6
            max-[1100px]:gap-4
            max-[850px]:hidden
          "
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={`/${link.href.replace(/^\/?/, "")}`}
              className="
                yard-nav-hover relative py-2
                text-[14px] font-bold
                text-yard-black no-underline
                whitespace-nowrap
              "
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* RIGHT SIDE BUTTONS */}
        <div className="flex shrink-0 items-center gap-2 max-[600px]:gap-1.5">

          {/* LOGIN - RED */}

<Link
  href="/login"
  className="
    inline-flex items-center justify-center
    gap-2 whitespace-nowrap rounded-full
    px-4 py-2.5 text-[12px] font-extrabold
    no-underline transition-all duration-200
    hover:-translate-y-0.5 hover:shadow-md
    max-[1100px]:px-3
    max-[850px]:py-2.5
    max-[600px]:px-2.5
    max-[600px]:py-2
    max-[600px]:text-[10px]
  "
  style={{
    backgroundColor: "#FF0000",
    color: "#FFFFFF",
  }}
>
  <UserRound
    size={17}
    strokeWidth={2.5}
    color="#FFFFFF"
    style={{
      color: "#FFFFFF",
      stroke: "#FFFFFF",
      flexShrink: 0,
      display: "block",
      visibility: "visible",
    }}
    aria-hidden="true"
  />

  <span style={{ color: "#FFFFFF" }}>
    Login
  </span>
</Link>


          {/* REGISTER - BLACK */}
          <Link
            href="/register"
            className="
              inline-flex items-center justify-center
              gap-1.5 whitespace-nowrap rounded-full
              px-4 py-2.5 text-[12px] font-extrabold
              no-underline transition-all duration-200
              hover:-translate-y-0.5 hover:shadow-md
              max-[1100px]:px-3
              max-[850px]:py-2.5
              max-[600px]:px-2
              max-[600px]:py-2
              max-[600px]:text-[9px]
            "
            style={{
              backgroundColor: "#090909",
              color: "#FFFFFF",
            }}
          >
            <Ticket
              size={15}
              className="max-[850px]:hidden"
              aria-hidden="true"
            />
            <span>Register &amp; Book Tickets</span>
          </Link>

          {/* MOBILE MENU */}
          <button
            type="button"
            className="
              hidden h-[38px] w-[38px]
              shrink-0 items-center justify-center
              rounded-full border border-[#ddd]
              bg-white text-yard-red
              max-[850px]:flex
              max-[600px]:h-[34px]
              max-[600px]:w-[34px]
            "
            aria-label={
              menuOpen ? "Close menu" : "Open menu"
            }
            aria-expanded={menuOpen}
            aria-controls="yard-mobile-nav"
            onClick={() =>
              setMenuOpen((value) => !value)
            }
          >
            {menuOpen ? (
              <X size={20} />
            ) : (
              <Menu size={20} />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <nav
          id="yard-mobile-nav"
          aria-label="Mobile navigation"
          className="
            absolute left-0 top-full w-full
            bg-white px-[22px] py-3 shadow-xl
          "
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={`/${link.href.replace(/^\/?/, "")}`}
              onClick={() => setMenuOpen(false)}
              className="
                flex items-center justify-between
                border-b border-[#eee] py-4
                text-sm font-bold
                text-yard-black no-underline
              "
            >
              {link.label}

              <ArrowRight
                size={16}
                className="text-yard-red"
                aria-hidden="true"
              />
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
