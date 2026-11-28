"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  MapPin,
  Ticket,
  ChevronDown,
  Images,
  CircleHelp,
  UsersRound,
  X,
  ZoomIn,
} from "lucide-react";

const event = {
  date: "Friday, December 25, 2026",
  city: "Makurdi, Benue State",
  venue:
    "No. 16 Senior Staff Quarters, First Campus, Rev. Fr. Moses Orshio Adasu University",
};

const orbitImages = [
  "/images/circle-1new.jpg",
  "/images/circle-3.jpg",
  "/images/circle-4new.jpg",
  "/images/circle-2white.jpg",
];

type Edition = {
  title: string;
  year: string;
  cover: string;
  photos: string[];
};

// Add more photographs to public/images.
// Replace the example filenames with your actual files.
const editions: Edition[] = [
  {
    title: "2024 Easter Edition",
    year: "2024",
    cover: "/images/2025-easter.webp",
    photos: [
      "/images/2025-easter.webp",
       "/images/2025-easter-1.jpeg",
        "/images/2025-easter-2.jpeg",
         "/images/2025-easter-3.jpeg",
          "/images/2025-easter-4.jpeg",
    ],
  },

  {
    title: "2025 Christmas Memories",
    year: "2025",
    cover: "/images/2025-christmas.jpg",
    photos: [
      "/images/2025-christmas.jpg",
       "/images/2025-christmas-1.jpg",
        "/images/2025-christmas-2.jpg",
         "/images/2025-christmas-3.jpg",
          "/images/2025-christmas-4.jpg",
    ],
  },

{
  title: "2026 Engaging Mind Edition",
  year: "2026",
  cover: "/images/engaging_mind.jpeg",
  photos: [
    "/images/engaging_mind.jpeg",
    "/images/engaging_mind-1.jpeg",
    "/images/engaging_mind-2.jpeg",
    "/images/engaging_mind-3new.jpeg",
    "/images/engaging_mind-4new.jpeg",
  ],
},
];

// ======================================
// HERO HEADING
// ======================================

function ChristmasHeading() {
  return (
    <h1 className="yard-hero-heading">
      <span className="yard-heading-line">
        <span className="yard-christmas-word">
          Biggers

          <Image
            src="/images/cap.jpg"
            alt=""
            width={100}
            height={100}
            className="yard-santa-cap"
            priority
          />
        </span>

        <span className="yard-heading-at">
          Yard
        </span>
      </span>

      <span className="yard-heading-highlight">
        Christmas Rendezvous
      </span>
    </h1>
  );
}

// ======================================
// HERO IMAGES
// ======================================

function HeroVisual() {
  return (
    <div className="yard-hero-art">
      <div className="yard-art-background" />

      <div
        className="yard-art-ring"
        aria-hidden="true"
      />

      <div className="yard-main-photo">
        <Image
          src="/images/hero.jpg"
          alt="Guests enjoying a previous Bigger's Yard edition"
          fill
          priority
          sizes="(max-width: 850px) 75vw, 42vw"
          className="object-cover object-center"
        />
      </div>

      <div className="yard-photo-orbit">
        {orbitImages.map((photo, index) => (
          <div
            key={photo}
            className={`yard-orbit-item yard-orbit-${index + 1}`}
          >
            <div className="yard-orbit-image">
              <Image
                src={photo}
                alt=""
                fill
                sizes="110px"
                className="object-cover"
              />
            </div>
          </div>
        ))}
      </div>

      <span className="yard-decor yard-decor-1" />
      <span className="yard-decor yard-decor-2" />
      <span className="yard-decor yard-decor-3" />
      <span className="yard-decor yard-decor-4" />
    </div>
  );
}

// ======================================
// HERO SECTION
// ======================================

function Hero() {
  return (
    <section id="home" className="yard-hero">
      <span className="yard-page-dot yard-page-dot-1" />
      <span className="yard-page-dot yard-page-dot-2" />
      <span className="yard-page-dot yard-page-dot-3" />

      <div className="yard-hero-container">
        <div className="yard-hero-content">
          <ChristmasHeading />

          <div className="yard-city">
            <MapPin
              size={23}
              strokeWidth={2.7}
              aria-hidden="true"
            />

            <span>{event.city}</span>
          </div>

          <div className="yard-event-info">
            <div className="yard-info-item">
              <CalendarDays
                size={23}
                strokeWidth={2.5}
                className="yard-info-icon"
                aria-hidden="true"
              />

              <div>
                <strong>December 25</strong>
                <span>Friday, 2026</span>
              </div>
            </div>

            <div className="yard-info-divider" />

            <div className="yard-info-item">
              <MapPin
                size={25}
                strokeWidth={2.5}
                className="yard-info-icon"
                aria-hidden="true"
              />

              <div>
                <strong>{event.venue}</strong>
                <span>{event.city}</span>
              </div>
            </div>
          </div>

          <Link
            href="/register"
            className="yard-book-button"
          >
            <Ticket
              size={21}
              aria-hidden="true"
            />

            <span>Register &amp; Book Tickets</span>

            <ArrowRight
              size={21}
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="yard-hero-image-column">
          <HeroVisual />
        </div>
      </div>

      <div
        className="yard-black-wave"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
        >
          <path
            d="M0 42 C200 120 340 25 570 55 C800 95 1030 5 1220 40 C1320 55 1390 65 1440 50 L1440 100 L0 100 Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
}

// ======================================
// ABOUT SECTION
// ======================================

function About() {
  return (
    <section id="about" className="yard-about">
      <div className="yard-about-container">
        <div className="yard-about-icon">
          <UsersRound
            size={30}
            strokeWidth={1.8}
          />
        </div>

        <div className="yard-about-label">
          <span className="yard-about-line" />
          <span>ABOUT</span>
          <span className="yard-about-line" />
        </div>

        <h2 className="yard-about-heading">
          More Than a Linkup.
          <br />
          <span>It&apos;s Our Tradition.</span>
        </h2>

        <div className="yard-about-editorial">
          <div className="yard-about-visual">
            <div className="yard-about-photo">
              <Image
                src="/images/memory-1.jpg"
                alt="Friends celebrating at Bigger's Yard"
                fill
                sizes="(max-width: 768px) 90vw, 45vw"
                className="object-cover"
              />
            </div>

            <div className="yard-about-stamp">
              <strong>2025</strong>
            </div>

            <span className="yard-about-photo-caption">
              THE BIGGER&apos;S YARD STORY
            </span>
          </div>

          <div className="yard-about-story">
            <span className="yard-about-watermark">
              2025
            </span>

            <span className="yard-about-story-label">
              HOW IT ALL STARTED
            </span>

            <h3>
              One Yard.
              <br />
              <span>Endless Memories.</span>
            </h3>

            <p>
              What started as a group of teenagers
              reuniting during school holidays has
              grown into a large community,
              accommodating more people with
              each event.
            </p>

            <p>
              Bigger&apos;s Yard is where friends
              come together for music, games,
              laughter, and moments worth
              remembering.
            </p>

            <div className="yard-about-story-footer">
              <span className="yard-about-red-line" />
              <span>
                GOOD PEOPLE. GREAT MEMORIES.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ======================================
// MEMORIES AND PHOTO GALLERIES
// ======================================

function Memories() {
  const [openedEdition, setOpenedEdition] =
    useState<number | null>(null);

  const [photoIndex, setPhotoIndex] = useState(0);

  const selected =
    openedEdition === null
      ? null
      : editions[openedEdition];

  // Keyboard controls and scroll locking.
  useEffect(() => {
    if (openedEdition === null) return;

    const oldOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenedEdition(null);
      }

      if (event.key === "ArrowRight") {
        setPhotoIndex((previous) => {
          const length =
            editions[openedEdition!].photos.length;

          return (previous + 1) % length;
        });
      }

      if (event.key === "ArrowLeft") {
        setPhotoIndex((previous) => {
          const length =
            editions[openedEdition!].photos.length;

          return (
            previous - 1 + length
          ) % length;
        });
      }
    }

    window.addEventListener(
      "keydown",
      onKeyDown
    );

    return () => {
      document.body.style.overflow = oldOverflow;

      window.removeEventListener(
        "keydown",
        onKeyDown
      );
    };
  }, [openedEdition]);

  function openEdition(index: number) {
    setPhotoIndex(0);
    setOpenedEdition(index);
  }

  function movePhoto(direction: -1 | 1) {
    if (!selected) return;

    setPhotoIndex((previous) => {
      const length = selected.photos.length;

      return (
        previous + direction + length
      ) % length;
    });
  }

  return (
    <section id="memories" className="by-memories">
      <div className="by-memories-container">
        <div className="by-memories-icon">
          <Images
            size={29}
            strokeWidth={1.8}
          />
        </div>

        <div className="by-memories-label">
          <span className="by-label-line" />
          <span>MEMORIES</span>
          <span className="by-label-line" />
        </div>

        <h2 className="by-memories-title">
          Relive the Last Three Editions
        </h2>

        <p className="by-memories-description">
          From epic games to great music and
          new friendships,
          <br className="by-desktop-break" />
          each edition of Bigger&apos;s Yard
          brought something special.
        </p>

        <div className="by-gallery">
          {editions.map((edition, index) => (
            <button
              type="button"
              key={edition.title}
              className={`by-gallery-item by-gallery-item-${index + 1}`}
              onClick={() => openEdition(index)}
              aria-label={`Open photo gallery for ${edition.title}`}
            >
              <span className="by-gallery-photo">
                <Image
                  src={edition.cover}
                  alt={edition.title}
                  fill
                  sizes="(max-width: 768px) 78vw, 32vw"
                  className="by-gallery-img"
                />

                <span className="by-gallery-hover">
                  <ZoomIn size={22} />
                  View photos
                </span>
              </span>

              <span className="by-edition-label">
                {edition.title}
              </span>

              <span className="by-gallery-hint">
                Open gallery
                <ArrowRight size={14} />
              </span>
            </button>
          ))}
        </div>

        <div
          className="by-gallery-arc"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1000 120"
            preserveAspectRatio="none"
          >
            <path
              d="M 10 110 Q 500 -100 990 110"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="1 7"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <p className="by-memories-message">
          Games, music, food, drinks, and memories —
          <br />
          all at Bigger&apos;s Yard.
        </p>

        <Link
          href="/register"
          className="by-memories-button"
        >
          <Ticket
            size={23}
            strokeWidth={2}
          />

          <span>Register &amp; Book Tickets</span>

          <ArrowRight
            size={23}
            strokeWidth={2}
          />
        </Link>
      </div>

      {/* POPUP PHOTO GALLERY */}
      {selected && (
        <div
          className="by-lightbox-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              setOpenedEdition(null);
            }
          }}
        >
          <div
            className="by-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.title} photo gallery`}
          >
            <div className="by-lightbox-top">
              <div>
                <span className="by-lightbox-eyebrow">
                  BIGGER&apos;S YARD ARCHIVE ·{" "}
                  {selected.year}
                </span>

                <h3>{selected.title}</h3>
              </div>

              <button
                type="button"
                className="by-lightbox-close"
                onClick={() =>
                  setOpenedEdition(null)
                }
                aria-label="Close gallery"
              >
                <X size={24} />
              </button>
            </div>

            <div className="by-lightbox-stage">
              <Image
                key={selected.photos[photoIndex]}
                src={selected.photos[photoIndex]}
                alt={`${selected.title} photograph ${photoIndex + 1}`}
                fill
                sizes="(max-width: 768px) 95vw, 85vw"
                className="by-lightbox-main-image"
              />

              {selected.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    className="by-lightbox-control by-lightbox-prev"
                    onClick={() => movePhoto(-1)}
                    aria-label="Previous photograph"
                  >
                    <ArrowLeft size={23} />
                  </button>

                  <button
                    type="button"
                    className="by-lightbox-control by-lightbox-next"
                    onClick={() => movePhoto(1)}
                    aria-label="Next photograph"
                  >
                    <ArrowRight size={23} />
                  </button>
                </>
              )}
            </div>

            <div className="by-lightbox-bottom">
              <span>
                Photo {photoIndex + 1} of{" "}
                {selected.photos.length}
              </span>

              {selected.photos.length > 1 && (
                <div className="by-lightbox-thumbs">
                  {selected.photos.map(
                    (src, index) => (
                      <button
                        type="button"
                        key={`${src}-${index}`}
                        className={`by-lightbox-thumb ${
                          index === photoIndex
                            ? "active"
                            : ""
                        }`}
                        onClick={() =>
                          setPhotoIndex(index)
                        }
                        aria-label={`Show photo ${index + 1}`}
                        aria-pressed={
                          index === photoIndex
                        }
                      >
                        <Image
                          src={src}
                          alt=""
                          fill
                          sizes="72px"
                          className="object-cover"
                        />
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ======================================
// FAQ SECTION
// ======================================

function FAQ() {
  return (
    <section id="faq" className="yard-faq">
      <div className="yard-faq-container">
        <div className="yard-faq-icon">
          <CircleHelp
            size={31}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>

        <div className="yard-faq-label">
          <span className="yard-faq-line" />
          <span>FAQ</span>
          <span className="yard-faq-line" />
        </div>

        <h2 className="yard-faq-heading">
          Frequently Asked Questions
        </h2>

        <p className="yard-faq-description">
          Everything you need to know before joining us.
        </p>

        <div className="yard-faq-list">
          <details className="yard-faq-item">
            <summary>
              <span>
                When is Bigger&apos;s Yard?
              </span>

              <ChevronDown
                className="yard-faq-arrow"
                size={22}
                aria-hidden="true"
              />
            </summary>

            <p>{event.date}.</p>
          </details>

          <details className="yard-faq-item">
            <summary>
              <span>Where is the event?</span>

              <ChevronDown
                className="yard-faq-arrow"
                size={22}
                aria-hidden="true"
              />
            </summary>

            <p>
              {event.venue}, {event.city}.
            </p>
          </details>

          <details className="yard-faq-item">
            <summary>
              <span>
                How will I receive my ticket?
              </span>

              <ChevronDown
                className="yard-faq-arrow"
                size={22}
                aria-hidden="true"
              />
            </summary>

            <p>
              After payment confirmation, you
              will receive an email with your
              personal QR ticket attached.
              You can also log in to your
              guest portal to view and
              download your ticket.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}

// ======================================
// LANDING PAGE
// ======================================

export default function Home() {
  return (
    <main className="yard-site">
      <Navbar />
      <Hero />
      <About />
      <Memories />
      <FAQ />
      <Footer />
    </main>
  );
}
