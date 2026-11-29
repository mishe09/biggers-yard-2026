"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Navbar from "../components/Navbar";
import ProfilePhotoUploader from "../components/ProfilePhotoUploader";
import Footer from "../components/Footer";
import {
  ArrowRight, CalendarDays, CheckCircle2, Clock3, Download,
  Gamepad2, Heart, ImagePlus, LoaderCircle, LockKeyhole,
  MapPin, PlayCircle, ShieldCheck, Sparkles, Ticket, UsersRound,
  X,
} from "lucide-react";

type TicketInfo = {
  hasTicket: boolean;
  ticketId?: string;
  qr?: string;
  checkedIn?: boolean;
  issuedAt?: string;
  error?: string;
};

type Memorial = {
  id: string;
  loved_one_name: string;
  relationship: string | null;
  message: string | null;
  created_at: string;
  review_status: string;
  image_url: string | null;
};

type Overview = {
  name: string;
  email: string;
  profile?: {
    username?: string;
    whatsapp?: string;
    instagram?: string;
    sex?: string;
    birth_month?: number | null;
    birth_day?: number | null;
    account_status?: string;
  };
  memorials: Memorial[];
};

export default function GuestPortal() {
  const router = useRouter();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [ticket, setTicket] = useState<TicketInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [memorials, setMemorials] = useState<Memorial[]>([]);
  const [lovedOne, setLovedOne] = useState("");
  const [relationship, setRelationship] = useState("");
  const [message, setMessage] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [profileResponse, ticketResponse] = await Promise.all([
          fetch("/api/portal/overview", { cache: "no-store" }),
          fetch("/api/ticket/mine", { cache: "no-store" }),
        ]);
        if (profileResponse.status === 401 || ticketResponse.status === 401) {
          router.replace("/login");
          return;
        }
        const profileResult = await profileResponse.json();
        const ticketResult = await ticketResponse.json();
        if (!active) return;
        if (!profileResponse.ok) throw new Error(profileResult.error || "Could not load your account.");
        setOverview(profileResult);
        setMemorials(profileResult.memorials || []);
        setTicket(ticketResponse.ok ? ticketResult : { hasTicket: false, error: ticketResult.error || "Ticket unavailable." });
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Could not open the portal.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (!image) { setPreview(null); return; }
    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] || null;
    setSubmissionMessage("");
    if (!selected) { setImage(null); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setSubmissionMessage("Select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setSubmissionMessage("The photo must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setImage(selected);
  }

  async function submitMemorial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (lovedOne.trim().length < 2 || !image) {
      setSubmissionMessage("Enter your loved one's name and choose a photo.");
      return;
    }
    setSubmitting(true);
    setSubmissionMessage("");
    try {
      const data = new FormData();
      data.set("loved_one_name", lovedOne.trim());
      data.set("relationship", relationship.trim());
      data.set("message", message.trim());
      data.set("photo", image);
      const response = await fetch("/api/portal/memorials", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      setMemorials(previous => [result.memorial, ...previous]);
      setLovedOne("");
      setRelationship("");
      setMessage("");
      setImage(null);
      if (fileRef.current) fileRef.current.value = "";
      setSubmissionMessage("Memorial received. The event team can review it privately.");
    } catch (cause) {
      setSubmissionMessage(cause instanceof Error ? cause.message : "Could not submit memorial.");
    } finally { setSubmitting(false); }
  }

  async function logOut() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  const displayName = overview?.name?.split(/\s+/)[0] || "Guest";

  return (
    <main className="min-h-screen overflow-hidden bg-white text-[#111111]">
      <Navbar />
      <div className="relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute -right-44 top-0 -z-10 h-[540px] w-[540px] rounded-full border border-red-100/80 sm:-right-24">
          {[48, 100, 152, 204].map(n => <span key={n} className="absolute rounded-full border border-red-100/90" style={{ inset: n }} />)}
        </div>
        <div aria-hidden className="pointer-events-none absolute -left-60 top-[650px] -z-10 h-[660px] w-[660px] rounded-full border border-red-100/80">
          {[55, 110, 165, 220, 275].map(n => <span key={n} className="absolute rounded-full border border-red-100/80" style={{ inset: n }} />)}
        </div>
        <div aria-hidden className="pointer-events-none absolute -right-56 bottom-12 -z-10 h-[570px] w-[570px] rounded-full border border-red-100/80">
          {[52, 104, 156, 208].map(n => <span key={n} className="absolute rounded-full border border-red-100/80" style={{ inset: n }} />)}
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          {loading ? (
            <div role="status" className="flex min-h-[45vh] items-center justify-center gap-3 text-[#666666]">
              <LoaderCircle className="animate-spin text-[#FF0000]" /> Loading your portal...
            </div>
          ) : error ? (
            <div role="alert" className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">{error}</div>
          ) : (
            <>
              <header className="mb-9 flex flex-col justify-between gap-5 sm:mb-11 sm:flex-row sm:items-end">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-4 py-2 text-[11px] font-black uppercase tracking-[.18em] text-[#FF0000]">
                    <Sparkles size={14} /> Bigger&apos;s Yard 2026
                  </span>
                  <h1 className="mt-5 text-[clamp(2.1rem,5.3vw,4.2rem)] font-black leading-[1.07] tracking-[-.055em]">
                    Welcome, <span className="text-[#FF0000]">{displayName}</span><span className="text-[#FF0000]">.</span>
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-[#656565] sm:text-base">Your Christmas experience starts here. Your ticket, event preview, and special memories are in one place.</p>
                </div>
                <button onClick={logOut} className="self-start rounded-full border border-[#dcdcdc] bg-white px-5 py-3 text-xs font-bold text-[#333] transition hover:border-[#FF0000] hover:text-[#FF0000]">Log out</button>
              </header>


              <section
                aria-label="Your information"
                className="mb-8 rounded-[28px] border border-[#e9e9e9] bg-white p-6 shadow-[0_18px_55px_rgba(0,0,0,.035)] sm:p-8"
              >
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-red-50 text-[#FF0000]">
                    <UsersRound size={22} />
                  </div>

                  <div>
                    <h2 className="text-xl font-black sm:text-2xl">
                      Your information
                    </h2>
                    <p className="text-xs text-[#777]">
                      Details saved when you registered
                    </p>
                  </div>
                </div>

                {/* OPTIONAL PROFILE PICTURE */}
                <ProfilePhotoUploader />

                {/* PERSONAL INFORMATION */}
                <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ["Full name", overview?.name],
                    ["Email", overview?.email],
                    ["Username", overview?.profile?.username],
                    ["WhatsApp", overview?.profile?.whatsapp],
                    ["Instagram", overview?.profile?.instagram],
                    [
                      "Birthday",
                      overview?.profile?.birth_month &&
                        overview?.profile?.birth_day
                        ? `${new Date(
                          2024,
                          Number(overview.profile.birth_month) - 1,
                          1
                        ).toLocaleString("en", {
                          month: "long",
                        })} ${overview.profile.birth_day}`
                        : "",
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={String(label)}
                      className="min-w-0 border-b border-[#f0f0f0] pb-3"
                    >
                      <dt className="text-xs font-bold uppercase tracking-wide text-[#888]">
                        {label}
                      </dt>

                      <dd className="mt-1 break-words text-sm font-bold text-[#111]">
                        {value || "Not provided"}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>


              <section aria-label="Event information" className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-[#111111] px-5 py-5 text-sm text-white sm:px-7">
                <span className="inline-flex items-center gap-2 font-bold"><CalendarDays size={18} className="text-[#FF0000]" /> Friday, 25 December 2026</span>
                <span className="inline-flex items-center gap-2 text-white/85"><MapPin size={18} className="text-[#FF0000]" /> BSU Staff Quarters, Makurdi</span>
              </section>

              <section aria-labelledby="ticket-heading" className="mb-9 grid overflow-hidden rounded-[28px] border border-[#e9e9e9] bg-white shadow-[0_24px_85px_rgba(0,0,0,.06)] lg:grid-cols-[1fr_380px]">
                <div className="flex flex-col justify-center px-6 py-9 sm:px-10 sm:py-12">
                  <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-xs font-extrabold text-[#FF0000]"><Ticket size={16} /> YOUR EVENT PASS</div>
                  <h2 id="ticket-heading" className="text-3xl font-black tracking-[-.04em] sm:text-4xl">Your Christmas <span className="text-[#FF0000]">ticket.</span></h2>
                  <p className="mt-4 max-w-md text-sm leading-7 text-[#666]">Keep your personal QR ticket ready. Our event staff will scan it at the entrance. Each ticket permits one admission only.</p>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    {ticket?.hasTicket ? (
                      <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${ticket.checkedIn ? "bg-[#f1f1f1] text-[#555]" : "bg-green-50 text-green-800"}`}>
                        <CheckCircle2 size={16} /> {ticket.checkedIn ? "Already checked in" : "Paid · Ticket active"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800"><Clock3 size={16} /> Payment not completed</span>
                    )}
                  </div>
                  {ticket?.error && <p role="alert" className="mt-3 text-sm text-red-700">{ticket.error}</p>}
                  <div className="mt-8 flex flex-wrap gap-3">
                    {ticket?.hasTicket && ticket.qr ? (
                      <>
                        <a href={ticket.qr} download="biggers-yard-2026-ticket.png" className="inline-flex items-center gap-2 rounded-full bg-[#FF0000] px-6 py-3.5 text-sm font-extrabold text-white hover:bg-[#d90000]"><Download size={17} /> Download QR code</a>
                        <Link href="/portal/ticket" className="inline-flex items-center gap-2 rounded-full border border-[#ddd] px-6 py-3.5 text-sm font-bold hover:border-[#FF0000]">Full ticket <ArrowRight size={16} /></Link>
                      </>
                    ) : (
                      <Link href="/payment" className="inline-flex items-center gap-2 rounded-full bg-[#FF0000] px-6 py-3.5 text-sm font-extrabold text-white">Complete payment <ArrowRight size={17} /></Link>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-center bg-[#111111] px-6 py-10 text-center text-white sm:px-10">
                  {ticket?.hasTicket && ticket.qr ? (
                    <div className="w-full max-w-[290px]">
                      <div className="rounded-[22px] bg-white p-5 shadow-xl">
                        {/* Server-generated QR returned only for the signed-in ticket owner. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={ticket.qr} alt="Your personal Bigger's Yard entrance QR code" className="mx-auto aspect-square w-full" />
                      </div>
                      <p className="mt-5 text-xs font-bold tracking-[.15em] text-white/75">SCAN AT THE ENTRANCE</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-5">
                      <div className="flex size-28 items-center justify-center rounded-[28px] border border-white/20 bg-white/10"><LockKeyhole size={42} className="text-white/80" /></div>
                      <h3 className="mt-5 text-xl font-black">Your QR ticket is locked</h3>
                      <p className="mt-2 max-w-xs text-sm leading-6 text-white/65">Once Paystack confirms your payment, your personal ticket will appear here.</p>
                    </div>
                  )}
                </div>
              </section>

              <section aria-labelledby="preview-heading" className="mb-9 overflow-hidden rounded-[28px] border border-[#e9e9e9] bg-white shadow-[0_20px_70px_rgba(0,0,0,.04)]">
                <div className="flex flex-wrap items-center justify-between gap-3 px-6 pb-5 pt-8 sm:px-9">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[.2em] text-[#FF0000]">THE EXPERIENCE</p>
                    <h2 id="preview-heading" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">A glimpse of the <span className="text-[#FF0000]">yard.</span></h2>
                    <p className="mt-2 text-sm text-[#666]">See a preview of the space and what to expect this Christmas.</p>
                  </div>
                  <PlayCircle size={32} className="text-[#FF0000]" />
                </div>
                <div className="bg-black">
                  <video className="aspect-video w-full object-contain" controls playsInline preload="metadata" aria-label="Bigger's Yard event layout preview">
                    <source src="/videos/portal-video.mp4" type="video/mp4" />
                    Your browser does not support video playback.
                  </video>
                </div>
                <p className="px-6 py-4 text-xs text-[#777] sm:px-9">Event preview · The final setup may change.</p>
              </section>

              <section aria-labelledby="connect-heading" className="mb-9 overflow-hidden rounded-[28px] border border-[#e9e9e9] bg-white p-6 sm:p-9">
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div className="max-w-2xl">
                    <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-red-50 text-[#FF0000]"><UsersRound size={25} /></div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 id="connect-heading" className="text-2xl font-black tracking-tight sm:text-3xl">In Yard <span className="text-[#FF0000]">Connect</span></h2>
                      <span className="rounded-full bg-[#111] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white">Coming soon</span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#666]">Meet other guests through games and shared activities. Soon, you will be able to choose games you like and connect with people who enjoy them too.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:min-w-[265px]">
                    <div className="rounded-2xl border border-[#eee] bg-[#fafafa] p-5"><Gamepad2 className="mb-4 text-[#FF0000]" /><p className="text-sm font-extrabold">Choose games</p><p className="mt-1 text-xs text-[#888]">Coming soon</p></div>
                    <div className="rounded-2xl border border-[#eee] bg-[#fafafa] p-5"><UsersRound className="mb-4 text-[#FF0000]" /><p className="text-sm font-extrabold">Meet players</p><p className="mt-1 text-xs text-[#888]">Coming soon</p></div>
                  </div>
                </div>
              </section>

              <section aria-labelledby="memorial-heading" className="rounded-[28px] border border-[#e9e9e9] bg-white p-6 shadow-[0_20px_70px_rgba(0,0,0,.04)] sm:p-9">
                <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-12">
                  <div>
                    <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-red-50 text-[#FF0000]"><Heart size={25} /></div>
                    <p className="text-[11px] font-black uppercase tracking-[.2em] text-[#FF0000]">A SPACE TO REMEMBER</p>
                    <h2 id="memorial-heading" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Forever<span className="text-[#FF0000]"> in the Yard</span></h2>
                    <p className="mt-4 text-sm leading-7 text-[#666]">At The 2026 Christmas Rendezvous, In a special way we will be remembering loved ones we lost this year, Upload a picture of your loved one and his/her name”. Then where to fill the name and upload picture will be under.</p>
                    <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#fafafa] p-4 text-xs leading-6 text-[#666]"><ShieldCheck size={21} className="shrink-0 text-[#FF0000]" /><p>Only you and authorised organisers can view your memorial submissions. They are not shown to other guests.</p></div>
                    {memorials.length > 0 && (
                      <div className="mt-7">
                        <h3 className="text-sm font-black">Your submissions</h3>
                        <div className="mt-3 space-y-3">
                          {memorials.map(item => (
                            <div key={item.id} className="flex items-center gap-3 rounded-xl border border-[#eee] p-3">
                              {item.image_url ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={item.image_url} alt={`Memorial for ${item.loved_one_name}`} className="size-14 shrink-0 rounded-lg object-cover" />
                              ) : <div className="size-14 rounded-lg bg-red-50" />}
                              <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{item.loved_one_name}</p><p className="text-xs text-[#777]">Submitted for private review</p></div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <form onSubmit={submitMemorial} className="rounded-[22px] border border-[#ececec] bg-[#fcfcfc] p-5 sm:p-7">
                    <h3 className="mb-5 text-lg font-black">Share their memory</h3>
                    <label className="mb-4 block text-sm font-bold">Loved one&apos;s name <span className="text-[#FF0000]">*</span>
                      <input required maxLength={120} minLength={2} value={lovedOne} onChange={e => setLovedOne(e.target.value)} placeholder="Full name" className="mt-2 w-full rounded-xl border border-[#ddd] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#FF0000]" />
                    </label>
                    <label className="mb-4 block text-sm font-bold">Your relationship <span className="text-xs font-normal text-[#888]">(optional)</span>
                      <input maxLength={80} value={relationship} onChange={e => setRelationship(e.target.value)} placeholder="e.g. My mother, my friend" className="mt-2 w-full rounded-xl border border-[#ddd] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#FF0000]" />
                    </label>
                    <label className="mb-4 block text-sm font-bold">A message <span className="text-xs font-normal text-[#888]">(optional)</span>
                      <textarea rows={4} maxLength={1000} value={message} onChange={e => setMessage(e.target.value)} placeholder="Share something you would like us to remember..." className="mt-2 w-full resize-y rounded-xl border border-[#ddd] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#FF0000]" />
                    </label>
                    <p className="mb-2 text-sm font-bold">Upload a photo <span className="text-[#FF0000]">*</span></p>
                    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} className="sr-only" id="memorial-photo" />
                    <label htmlFor="memorial-photo" className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e1d3d3] bg-white p-5 text-center hover:border-[#FF0000]">
                      {preview ? (
                        <div className="relative"><Image src={preview} alt="Selected memorial photograph" width={180} height={125} unoptimized className="max-h-36 rounded-xl object-contain" /><span className="mt-2 block text-xs text-[#777]">Change photo</span></div>
                      ) : <><ImagePlus size={26} className="text-[#FF0000]" /><span className="mt-2 text-sm font-bold">Choose a photograph</span><span className="mt-1 text-xs text-[#888]">JPG, PNG or WebP · Max 5 MB</span></>}
                    </label>
                    {image && <button type="button" onClick={() => { setImage(null); if (fileRef.current) fileRef.current.value = ""; }} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#777] hover:text-[#FF0000]"><X size={14} /> Remove image</button>}
                    {submissionMessage && <p role="status" className="mt-4 rounded-xl border border-[#e7e7e7] bg-white p-3 text-sm leading-6 text-[#555]">{submissionMessage}</p>}
                    <button type="submit" disabled={submitting} style={{ backgroundColor: submitting ? "#777777" : "#FF0000", color: "#FFFFFF" }} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-black disabled:cursor-not-allowed">
                      {submitting ? <><LoaderCircle size={17} className="animate-spin" /> Submitting...</> : <><Heart size={17} /> Submit memorial</>}
                    </button>
                    <p className="mt-3 text-center text-xs leading-5 text-[#888]">This submission is private and goes to the admin review area.</p>
                  </form>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
      <Footer />
    </main>
  );
}
