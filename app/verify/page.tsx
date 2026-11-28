
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Html5Qrcode } from "html5-qrcode";

import { createClient } from "@/lib/supabase/client";
import OfficerActivity from "@/app/components/OfficerActivity";

import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  LayoutDashboard,
  Loader2,
  LogOut,
  QrCode,
  ShieldCheck,
  Ticket,
  UserPlus,
} from "lucide-react";

type Staff = {
  name: string;
  role: "verification" | "registration" | "super_admin";
};

type Scan = {
  status: "valid" | "invalid" | "already_used" | "admitted";
  guestName?: string;
  source?: string;
  serial?: string | null;
  checkedInAt?: string | null;
  qr?: string;
  message?: string;
};

type Tab = "dashboard" | "scan" | "physical";
type CameraState = "off" | "starting" | "on";

type PhysicalForm = {
  serial: string;
  fullName: string;
  email: string;
  phone: string;
  nickname: string;
  instagram: string;
  confirmedPayment: boolean;
};

const EMPTY_PHYSICAL: PhysicalForm = {
  serial: "",
  fullName: "",
  email: "",
  phone: "",
  nickname: "",
  instagram: "",
  confirmedPayment: false,
};

const inputClass =
  "mt-2 block w-full min-w-0 rounded-xl " +
  "border border-[#dddddd] bg-white " +
  "px-4 py-3 text-sm text-[#111111] " +
  "outline-none transition " +
  "focus:border-[#ff2233] " +
  "focus:ring-2 focus:ring-red-100";

export default function VerificationPortal() {
  const router = useRouter();

  const [staff, setStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);

  const [tab, setTab] = useState<Tab>("dashboard");

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [qr, setQr] = useState("");
  const [scan, setScan] = useState<Scan | null>(null);

  const [cameraState, setCameraState] =
    useState<CameraState>("off");

  const [physical, setPhysical] =
    useState<PhysicalForm>({ ...EMPTY_PHYSICAL });

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const startingRef = useRef(false);
  const startedRef = useRef(false);
  const stoppingRef = useRef(false);
  const cancelRef = useRef(false);
  const mountedRef = useRef(false);

  // ==========================================
  // LOAD OFFICER SESSION
  // ==========================================

  useEffect(() => {
    mountedRef.current = true;
    let active = true;

    async function getOfficer() {
      try {
        const response = await fetch(
          "/api/verify/session",
          {
            cache: "no-store",
            credentials: "same-origin",
          }
        );

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          router.replace("/verify/login");
          return;
        }

        if (!response.ok) {
          throw new Error(
            "Could not verify officer access."
          );
        }

        const result = await response.json();

        if (active) {
          setStaff(result.staff);
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load officer account."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void getOfficer();

    return () => {
      active = false;
      mountedRef.current = false;
      cancelRef.current = true;

      const scanner = scannerRef.current;

      if (scanner && startedRef.current) {
        void scanner.stop().then(
          () => {
            try {
              scanner.clear();
            } catch {
              // Ignore cleanup errors.
            }
          },
          console.error
        );
      }
    };
  }, [router]);

  // ==========================================
  // STOP CAMERA
  // ==========================================

  const stopCamera = useCallback(async () => {
    cancelRef.current = true;

    if (stoppingRef.current) return;

    if (startingRef.current) {
      if (mountedRef.current) {
        setCameraState("off");
      }
      return;
    }

    const scanner = scannerRef.current;

    if (!scanner) {
      if (mountedRef.current) {
        setCameraState("off");
      }
      return;
    }

    stoppingRef.current = true;

    try {
      if (startedRef.current) {
        await scanner.stop();
      }

      try {
        scanner.clear();
      } catch {
        // Scanner may already be cleared.
      }
    } catch (cause) {
      console.warn("[OFFICER CAMERA] Stop:", cause);
    } finally {
      if (scannerRef.current === scanner) {
        scannerRef.current = null;
      }

      startedRef.current = false;
      stoppingRef.current = false;

      if (mountedRef.current) {
        setCameraState("off");
      }
    }
  }, []);

  // ==========================================
  // START CAMERA
  // ==========================================

  async function startCamera() {
    if (
      startingRef.current ||
      startedRef.current ||
      stoppingRef.current
    ) {
      return;
    }

    cancelRef.current = false;
    startingRef.current = true;

    setCameraState("starting");
    setError("");
    setMessage("");
    setScan(null);

    let scanner: Html5Qrcode | null = null;

    try {
      if (!window.isSecureContext) {
        throw new Error(
          "Camera access requires localhost or HTTPS."
        );
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Your browser does not support camera access."
        );
      }

      const { Html5Qrcode } =
        await import("html5-qrcode");

      if (cancelRef.current) return;

      const cameras = await Html5Qrcode.getCameras();

      if (cancelRef.current) return;

      if (!cameras.length) {
        throw new Error(
          "No camera found on this device."
        );
      }

      const selected =
        cameras.find((item) =>
          /back|rear|environment/i.test(item.label)
        ) ?? cameras[0];

      scanner = new Html5Qrcode(
        "by-qr-scanner",
        { verbose: false }
      );

      scannerRef.current = scanner;

      await scanner.start(
        selected.id,
        {
          fps: 10,
          qrbox: (width, height) => {
            const size = Math.max(
              100,
              Math.min(
                240,
                Math.floor(width * 0.7),
                Math.floor(height * 0.7)
              )
            );

            return {
              width: size,
              height: size,
            };
          },
        },
        (decodedText) => {
          if (cancelRef.current) return;

          setQr(decodedText.trim());
          setScan(null);

          setMessage(
            "QR scanned. Click Check Ticket to verify the guest."
          );

          void stopCamera();
        },
        () => {
          // A frame without a QR is normal.
        }
      );

      startedRef.current = true;

      if (
        cancelRef.current ||
        !mountedRef.current
      ) {
        startingRef.current = false;
        await stopCamera();
        return;
      }

      setCameraState("on");
    } catch (cause) {
      if (
        mountedRef.current &&
        !cancelRef.current
      ) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not start camera."
        );
      }

      if (scanner) {
        try {
          if (startedRef.current) {
            await scanner.stop();
          }

          scanner.clear();
        } catch {
          // Ignore cleanup errors.
        }
      }

      if (scannerRef.current === scanner) {
        scannerRef.current = null;
      }

      startedRef.current = false;

      if (mountedRef.current) {
        setCameraState("off");
      }
    } finally {
      startingRef.current = false;
    }
  }

  // ==========================================
  // SWITCH PORTAL SECTIONS
  // ==========================================

  async function changeTab(next: Tab) {
    if (next === tab) return;

    await stopCamera();

    setTab(next);
    setError("");
    setMessage("");
    setScan(null);
  }

  // ==========================================
  // API HELPER
  // ==========================================

  async function post(
    path: string,
    body: unknown
  ) {
    const response = await fetch(path, {
      method: "POST",
      cache: "no-store",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const result = await response
      .json()
      .catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.error ||
          `Request failed (${response.status}).`
      );
    }

    return result;
  }

  // ==========================================
  // VERIFY QR TICKET
  // ==========================================

  async function verifyTicket(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!qr.trim() || busy) return;

    setBusy(true);
    setError("");
    setMessage("");
    setScan(null);

    try {
      const result: Scan = await post(
        "/api/verify/check",
        { qr: qr.trim() }
      );

      setScan(result);

      if (result.status === "valid") {
        setMessage(
          "Valid ticket. Check the guest's identity before granting entry."
        );
      } else if (
        result.status === "already_used"
      ) {
        setError(
          "Entry denied. This ticket has already been used."
        );
      } else {
        setError(
          result.message || "Ticket not found."
        );
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Ticket verification failed."
      );
    } finally {
      setBusy(false);
    }
  }

  // ==========================================
  // GRANT ENTRY
  // ==========================================

  async function grantEntry() {
    if (
      scan?.status !== "valid" ||
      !scan.qr ||
      busy
    ) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const result = await post(
        "/api/verify/admit",
        { qr: scan.qr }
      );

      setScan({
        ...scan,
        status: result.status,
        checkedInAt:
          result.status === "admitted"
            ? new Date().toISOString()
            : scan.checkedInAt,
      });

      if (result.status === "admitted") {
        setMessage(
          "Entry granted. Your officer account has been recorded."
        );
      } else {
        setMessage("");

        setError(
          result.message || "Entry denied."
        );
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Admission failed."
      );
    } finally {
      setBusy(false);
    }
  }

  // ==========================================
  // REGISTER PHYSICAL TICKET
  // ==========================================

  async function registerPhysical(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy) return;

    if (!physical.confirmedPayment) {
      setError(
        "Confirm payment and check the printed ticket."
      );
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const result = await post(
        "/api/verify/physical",
        {
          serial: physical.serial
            .trim()
            .toUpperCase(),

          fullName: physical.fullName.trim(),

          email: physical.email
            .trim()
            .toLowerCase(),

          phone: physical.phone.trim(),

          nickname: physical.nickname
            .trim()
            .toLowerCase(),

          instagram: physical.instagram.trim(),

          confirmedPayment:
            physical.confirmedPayment,
        }
      );

      setMessage(
        result.message ||
          "Physical ticket registered successfully."
      );

      setPhysical({ ...EMPTY_PHYSICAL });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Physical registration failed."
      );
    } finally {
      setBusy(false);
    }
  }

  // ==========================================
  // OFFICER LOGOUT
  // ==========================================

  async function logout() {
    await stopCamera();

    try {
      await createClient("officer")
        .auth.signOut();

      window.location.assign(
        "/verify/login"
      );
    } catch {
      setError(
        "Could not log out. Please try again."
      );
    }
  }

  const canOperate =
    staff?.role === "verification" ||
    staff?.role === "registration" ||
    staff?.role === "super_admin";

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa] text-[#111111]">

      {/* BACKGROUND DECORATIONS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-44 -top-36 size-[600px] rounded-full border border-red-200"
      >
        <div className="absolute inset-16 rounded-full border border-black/10" />
        <div className="absolute inset-32 rounded-full border border-red-100" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 -left-44 size-[560px] rounded-full border border-black/10"
      >
        <div className="absolute inset-14 rounded-full border border-red-200" />
        <div className="absolute inset-28 rounded-full border border-black/10" />
      </div>

      {/* HEADER */}
      <header className="relative z-10 border-b border-[#eeeeee] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <Link
            href="/"
            className="text-lg font-black"
          >
            BIGGER&apos;S{" "}
            <span className="text-[#ff2233]">
              YARD
            </span>

            <span className="ml-2 text-[10px] uppercase tracking-widest text-[#777777]">
              Staff
            </span>
          </Link>

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 rounded-full border border-[#dddddd] bg-white px-4 py-2 text-xs font-bold hover:border-[#ff2233]"
          >
            <LogOut size={16} />
            Officer Logout
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-9 sm:px-6">
        <p className="text-xs font-black uppercase tracking-[.2em] text-[#ff2233]">
          Bigger&apos;s Yard · Christmas 2026
        </p>

        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
          Officer{" "}
          <span className="text-[#ff2233]">
            Portal.
          </span>
        </h1>

        <p className="mt-3 text-sm text-[#666666]">
          {loading
            ? "Checking officer account..."
            : staff
            ? `Welcome, ${staff.name}`
            : "Officer session unavailable"}
        </p>

        {loading && (
          <div className="mt-8 flex items-center gap-2 text-sm text-[#555555]">
            <Loader2
              size={18}
              className="animate-spin"
            />
            Loading your portal...
          </div>
        )}

        {!loading && !staff && error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {canOperate && (
          <>
            {/* PORTAL NAVIGATION */}
            <nav
              aria-label="Officer portal sections"
              className="mt-8 flex flex-wrap gap-3"
            >
              <button
                type="button"
                onClick={() =>
                  void changeTab("dashboard")
                }
                className={`flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold ${
                  tab === "dashboard"
                    ? "bg-[#ff2233] text-white"
                    : "border border-[#dddddd] bg-white"
                }`}
              >
                <LayoutDashboard size={18} />
                My Dashboard
              </button>

              <button
                type="button"
                onClick={() =>
                  void changeTab("scan")
                }
                className={`flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold ${
                  tab === "scan"
                    ? "bg-[#ff2233] text-white"
                    : "border border-[#dddddd] bg-white"
                }`}
              >
                <QrCode size={18} />
                Scan QR & Admit
              </button>

              <button
                type="button"
                onClick={() =>
                  void changeTab("physical")
                }
                className={`flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold ${
                  tab === "physical"
                    ? "bg-[#ff2233] text-white"
                    : "border border-[#dddddd] bg-white"
                }`}
              >
                <UserPlus size={18} />
                Register Physical
              </button>
            </nav>

            {tab === "dashboard" && (
              <OfficerActivity />
            )}

            {tab !== "dashboard" && (
              <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_.8fr]">
                <section className="relative overflow-hidden rounded-[28px] border border-[#e7e7e7] bg-white p-5 shadow-sm sm:p-8">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border border-red-100"
                  >
                    <div className="absolute inset-10 rounded-full border border-black/10" />
                    <div className="absolute inset-20 rounded-full border border-red-100" />
                  </div>

                  <div className="relative">
                    {/* QR SCANNING */}
                    {tab === "scan" && (
                      <>
                        <div className="flex items-center gap-3">
                          <QrCode
                            size={26}
                            className="text-[#ff2233]"
                          />

                          <h2 className="text-xl font-black">
                            Verify Guest Ticket
                          </h2>
                        </div>

                        <p className="mt-3 text-sm leading-6 text-[#666666]">
                          Scan the guest&apos;s QR code,
                          check their identity, and grant
                          entry only when the ticket is valid.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          {cameraState === "off" ? (
                            <button
                              type="button"
                              onClick={() =>
                                void startCamera()
                              }
                              className="flex items-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-sm font-bold text-white hover:bg-[#ff2233]"
                            >
                              <Camera size={18} />
                              Open Camera Scanner
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                void stopCamera()
                              }
                              className="flex items-center gap-2 rounded-full bg-[#ff2233] px-5 py-3 text-sm font-bold text-white"
                            >
                              <CameraOff size={18} />
                              Close Camera
                            </button>
                          )}

                          {cameraState === "starting" && (
                            <span className="flex items-center gap-2 text-xs text-[#666666]">
                              <Loader2
                                size={16}
                                className="animate-spin"
                              />
                              Starting camera...
                            </span>
                          )}

                          {cameraState === "on" && (
                            <span className="flex items-center gap-2 text-xs font-bold text-green-700">
                              <CheckCircle2 size={17} />
                              Camera Active
                            </span>
                          )}
                        </div>

                        <div className="mt-5 overflow-hidden rounded-2xl border border-[#eeeeee] bg-[#111111]">
                          <div
                            id="by-qr-scanner"
                            className="w-full"
                          />
                        </div>

                        <form
                          onSubmit={verifyTicket}
                          className="mt-6"
                        >
                          <label className="block text-sm font-bold">
                            QR Ticket Code

                            <textarea
                              rows={2}
                              className={inputClass}
                              placeholder="BY26:..."
                              value={qr}
                              onChange={(event) => {
                                setQr(
                                  event.target.value
                                );
                                setScan(null);
                              }}
                            />
                          </label>

                          <p className="mt-2 text-xs text-[#777777]">
                            The scanned code appears here.
                            You can also enter it manually.
                          </p>

                          <button
                            type="submit"
                            disabled={
                              busy || !qr.trim()
                            }
                            className="mt-4 w-full rounded-full bg-[#ff2233] px-5 py-3.5 text-sm font-bold text-white disabled:opacity-50"
                          >
                            {busy
                              ? "Checking..."
                              : "Check Ticket"}
                          </button>
                        </form>

                        {scan && (
                          <div
                            className={`mt-6 rounded-2xl border p-5 ${
                              scan.status === "valid" ||
                              scan.status === "admitted"
                                ? "border-green-200 bg-green-50"
                                : "border-red-200 bg-red-50"
                            }`}
                          >
                            <p className="flex items-center gap-2 font-black">
                              {scan.status === "valid" ||
                              scan.status === "admitted" ? (
                                <CheckCircle2
                                  size={20}
                                />
                              ) : (
                                <AlertTriangle
                                  size={20}
                                />
                              )}

                              {scan.status === "valid"
                                ? "Valid Ticket"
                                : scan.status === "admitted"
                                ? "Entry Granted"
                                : scan.status === "already_used"
                                ? "Already Admitted"
                                : "Invalid Ticket"}
                            </p>

                            {scan.guestName && (
                              <div className="mt-4 space-y-2 text-sm">
                                <p>
                                  <strong>Guest:</strong>{" "}
                                  {scan.guestName}
                                </p>

                                <p>
                                  <strong>
                                    Ticket Type:
                                  </strong>{" "}
                                  {scan.source === "physical"
                                    ? "Physical"
                                    : "Online"}
                                </p>

                                {scan.serial && (
                                  <p>
                                    <strong>
                                      Serial:
                                    </strong>{" "}
                                    {scan.serial}
                                  </p>
                                )}

                                {scan.checkedInAt && (
                                  <p>
                                    <strong>
                                      Entry Time:
                                    </strong>{" "}
                                    {new Date(
                                      scan.checkedInAt
                                    ).toLocaleString()}
                                  </p>
                                )}
                              </div>
                            )}

                            {scan.status === "valid" && (
                              <button
                                type="button"
                                onClick={() =>
                                  void grantEntry()
                                }
                                disabled={busy}
                                className="mt-5 w-full rounded-full bg-green-700 px-5 py-3.5 font-bold text-white disabled:opacity-50"
                              >
                                Confirm Admission
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* PHYSICAL REGISTRATION */}
                    {tab === "physical" && (
                      <>
                        <div className="flex items-center gap-3">
                          <Ticket
                            size={26}
                            className="text-[#ff2233]"
                          />

                          <h2 className="text-xl font-black">
                            Register Physical Ticket
                          </h2>
                        </div>

                        <p className="mt-3 text-sm leading-6 text-[#666666]">
                          Register a guest who has
                          already bought a printed
                          ticket. The guest will not
                          pay again through Paystack.
                        </p>

                        <form
                          onSubmit={registerPhysical}
                          className="mt-6 grid gap-4 sm:grid-cols-2"
                        >
                          {/* SERIAL */}
                          <label className="text-sm font-bold">
                            Ticket Serial Number *

                            <input
                              required
                              type="text"
                              className={inputClass}
                              placeholder="BY101"
                              value={physical.serial}
                              onChange={(event) =>
                                setPhysical({
                                  ...physical,
                                  serial:
                                    event.target.value
                                      .toUpperCase(),
                                })
                              }
                            />
                          </label>

                          {/* NAME */}
                          <label className="text-sm font-bold">
                            Guest Full Name *

                            <input
                              required
                              type="text"
                              minLength={2}
                              maxLength={120}
                              className={inputClass}
                              placeholder="Guest full name"
                              value={physical.fullName}
                              onChange={(event) =>
                                setPhysical({
                                  ...physical,
                                  fullName:
                                    event.target.value,
                                })
                              }
                            />
                          </label>

                          {/* EMAIL */}
                          <label className="text-sm font-bold sm:col-span-2">
                            Guest Email Address *

                            <input
                              required
                              type="email"
                              className={inputClass}
                              placeholder="guest@example.com"
                              value={physical.email}
                              onChange={(event) =>
                                setPhysical({
                                  ...physical,
                                  email:
                                    event.target.value,
                                })
                              }
                            />
                          </label>

                          {/* PHONE */}
                          <label className="text-sm font-bold sm:col-span-2">
                            Phone / WhatsApp

                            <input
                              type="tel"
                              maxLength={30}
                              className={inputClass}
                              placeholder="+234 800 000 0000"
                              value={physical.phone}
                              onChange={(event) =>
                                setPhysical({
                                  ...physical,
                                  phone:
                                    event.target.value,
                                })
                              }
                            />
                          </label>

                          {/* NICKNAME */}
                          <label className="text-sm font-bold">
                            Nickname *

                            <input
                              required
                              type="text"
                              minLength={3}
                              maxLength={30}
                              autoComplete="off"
                              className={inputClass}
                              placeholder="Guest nickname"
                              value={physical.nickname}
                              onChange={(event) =>
                                setPhysical({
                                  ...physical,
                                  nickname:
                                    event.target.value,
                                })
                              }
                            />

                            <span className="mt-1 block text-xs font-normal text-[#777777]">
                              Letters, numbers,
                              underscores, and periods.
                            </span>
                          </label>

                          {/* INSTAGRAM */}
                          <label className="text-sm font-bold">
                            Instagram Handle
                            <span className="ml-2 text-xs font-normal text-[#888888]">
                              (optional)
                            </span>

                            <input
                              type="text"
                              maxLength={31}
                              className={inputClass}
                              placeholder="@guestname"
                              value={physical.instagram}
                              onChange={(event) =>
                                setPhysical({
                                  ...physical,
                                  instagram:
                                    event.target.value,
                                })
                              }
                            />
                          </label>

                          {/* CONFIRM PAYMENT */}
                          <label className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm sm:col-span-2">
                            <input
                              type="checkbox"
                              className="mt-1 size-4 accent-red-600"
                              checked={
                                physical.confirmedPayment
                              }
                              onChange={(event) =>
                                setPhysical({
                                  ...physical,
                                  confirmedPayment:
                                    event.target.checked,
                                })
                              }
                            />

                            <span>
                              <strong>
                                Payment collected.
                              </strong>{" "}
                              I confirm that the guest
                              has paid and I have checked
                              the printed ticket.
                            </span>
                          </label>

                          {/* SUBMIT */}
                          <button
                            type="submit"
                            disabled={
                              busy ||
                              !physical.confirmedPayment
                            }
                            className="rounded-full bg-[#ff2233] px-6 py-4 text-sm font-black text-white disabled:opacity-50 sm:col-span-2"
                          >
                            {busy
                              ? "Registering Guest..."
                              : "Register Guest & Send Invitation"}
                          </button>
                        </form>

                        <div className="mt-6 rounded-xl border border-[#eeeeee] bg-[#fafafa] p-4 text-sm text-[#666666]">
                          <p className="font-bold text-[#111111]">
                            What happens next?
                          </p>

                          <p className="mt-2 leading-6">
                            The guest receives a
                            password setup email
                            with a red button.
                            After setting a password,
                            the guest logs in and
                            views the QR ticket in
                            the Guest Portal.
                          </p>
                        </div>
                      </>
                    )}

                    {/* ERROR */}
                    {error && (
                      <div
                        role="alert"
                        className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                      >
                        <AlertTriangle
                          size={18}
                          className="shrink-0"
                        />
                        {error}
                      </div>
                    )}

                    {/* SUCCESS */}
                    {message && (
                      <div
                        role="status"
                        className="mt-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
                      >
                        <CheckCircle2
                          size={18}
                          className="shrink-0"
                        />
                        {message}
                      </div>
                    )}
                  </div>
                </section>

                {/* SIDE PANEL */}
                <aside className="relative overflow-hidden rounded-[28px] bg-[#111111] p-7 text-white">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 top-10 size-72 rounded-full border border-red-500/40"
                  >
                    <div className="absolute inset-10 rounded-full border border-white/15" />
                    <div className="absolute inset-20 rounded-full border border-red-500/25" />
                  </div>

                  <div className="relative">
                    <ShieldCheck
                      size={32}
                      className="text-[#ff2233]"
                    />

                    <h2 className="mt-6 text-2xl font-black">
                      One Ticket.
                      <br />
                      One Entry.
                    </h2>

                    <p className="mt-5 text-sm leading-7 text-white/60">
                      Every guest receives a unique
                      QR ticket. Each physical ticket
                      serial can be registered only once.
                    </p>

                    <div className="mt-7 space-y-4 border-t border-white/15 pt-6 text-sm text-white/70">
                      <p>
                        Online and physical tickets
                        use the same QR scanner.
                      </p>
                      <p>
                        A used ticket cannot grant
                        admission twice.
                      </p>
                      <p>
                        Each admission is linked
                        to the officer who granted it.
                      </p>
                      <p>
                        The administrator can review
                        combined event totals.
                      </p>
                    </div>
                  </div>
                </aside>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
