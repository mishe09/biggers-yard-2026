
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

import {
  ArrowRight,
  AtSign,
  CheckCircle2,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";

type GuestDetails = {
  email: string;
  fullName: string;
  nickname: string;
  instagram: string;
};

const inputClass =
  "mt-2 block w-full rounded-xl " +
  "border border-[#dddddd] bg-white " +
  "px-4 py-3.5 text-sm text-[#111111] " +
  "outline-none transition " +
  "focus:border-[#FF0000] " +
  "focus:ring-2 focus:ring-red-500/10";

export default function ActivateAccount() {
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);

  const [guest, setGuest] =
    useState<GuestDetails>({
      email: "",
      fullName: "",
      nickname: "",
      instagram: "",
    });

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");

  // ==========================================
  // VERIFY INVITATION
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function checkInvitation() {
      const supabase = createClient();

      try {
        const url = new URL(
          window.location.href
        );

        const code =
          url.searchParams.get("code");

        const tokenHash =
          url.searchParams.get("token_hash");

        const type =
          url.searchParams.get("type");

        // Support Supabase PKCE redirects.
        if (code) {
          const {
            error,
          } = await supabase.auth
            .exchangeCodeForSession(code);

          if (error) {
            throw new Error(
              "This invitation could not be verified. It may have expired."
            );
          }
        }

        // Support token_hash invitation links.
        else if (
          tokenHash &&
          type === "invite"
        ) {
          const {
            error,
          } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: "invite",
          });

          if (error) {
            throw new Error(
              "This invitation could not be verified. It may have expired."
            );
          }
        }

        // Support Supabase access-token redirects.
        else {
          const hash =
            new URLSearchParams(
              window.location.hash.replace(
                /^#/,
                ""
              )
            );

          const accessToken =
            hash.get("access_token");

          const refreshToken =
            hash.get("refresh_token");

          if (
            accessToken &&
            refreshToken
          ) {
            const {
              error,
            } = await supabase.auth
              .setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });

            if (error) {
              throw new Error(
                "Could not start the invitation session."
              );
            }
          }
        }

        const {
          data,
          error,
        } = await supabase.auth.getUser();

        if (
          error ||
          !data.user
        ) {
          throw new Error(
            "Open the invitation link from your email to activate your account."
          );
        }

        // This page is for physical-ticket guests.
        const metadata =
          data.user.user_metadata ?? {};

        if (
          metadata.registration_source !==
          "physical"
        ) {
          throw new Error(
            "This account does not have a physical-ticket invitation."
          );
        }

        if (cancelled) return;

        const nickname =
          typeof metadata.nickname === "string"
            ? metadata.nickname
            : typeof metadata.username === "string"
            ? metadata.username
            : "";

        setGuest({
          email:
            data.user.email ?? "",

          fullName:
            typeof metadata.full_name === "string"
              ? metadata.full_name
              : "",

          nickname,

          instagram:
            typeof metadata.instagram === "string"
              ? metadata.instagram
              : "",
        });

        setReady(true);

        // Remove invitation tokens from the
        // visible browser address after use.
        window.history.replaceState(
          {},
          "",
          "/auth/activate"
        );
      } catch (cause) {
        if (!cancelled) {
          setMessage(
            cause instanceof Error
              ? cause.message
              : "Could not verify the invitation."
          );
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    }

    void checkInvitation();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // SAVE PASSWORD
  // ==========================================

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!ready || busy) return;

    const nickname =
      guest.nickname.trim().toLowerCase();

    const instagram =
      guest.instagram
        .trim()
        .replace(/^@/, "")
        .toLowerCase();

    if (
      !/^[a-z0-9_.]{3,30}$/.test(nickname)
    ) {
      setMessage(
        "Nickname must contain 3–30 letters, numbers, underscores, or periods."
      );
      return;
    }

    if (
      instagram &&
      !/^[a-z0-9._]{1,30}$/.test(instagram)
    ) {
      setMessage(
        "Enter a valid Instagram handle or leave it empty."
      );
      return;
    }

    if (
      password.length < 8 ||
      password.length > 128 ||
      password !== confirm
    ) {
      setMessage(
        "Enter matching passwords containing 8–128 characters."
      );
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const supabase = createClient();

      // Save password and guest profile metadata.
      const {
        error,
      } = await supabase.auth.updateUser({
        password,
        data: {
          username: nickname,
          nickname,
          instagram,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      // End invitation session.
      // Guest will log in again with email/password.
      const {
        error: signOutError,
      } = await supabase.auth.signOut();

      if (signOutError) {
        setMessage(
          "Password saved successfully. Please log out and sign in again."
        );

        setBusy(false);
        return;
      }

      window.location.replace(
        "/login?activated=1"
      );
    } catch (cause) {
      setMessage(
        cause instanceof Error
          ? cause.message
          : "Could not save your password."
      );

      setBusy(false);
    }
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fafafa] px-4 py-12 text-[#111111]">

      {/* BACKGROUND */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-44 top-4 size-[570px] rounded-full border border-red-200"
      >
        <div className="absolute inset-16 rounded-full border border-black/10" />
        <div className="absolute inset-32 rounded-full border border-red-100" />
      </div>

      {/* CARD */}
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-[28px] border border-[#eeeeee] bg-white shadow-xl">

        {/* HEADER */}
        <div className="bg-[#111111] px-8 py-7 text-center">
          <p className="text-2xl font-black text-white">
            BIGGER&apos;S{" "}
            <span className="text-[#FF3030]">
              YARD
            </span>
          </p>

          <p className="mt-2 text-[10px] font-bold tracking-[.22em] text-red-200">
            CHRISTMAS RENDEZVOUS 2026
          </p>
        </div>

        <div className="p-6 sm:p-9">
          {/* ICON */}
          <div className="mb-6 flex size-14 items-center justify-center rounded-2xl bg-red-50 text-[#FF0000]">
            <LockKeyhole size={27} />
          </div>

          <h1 className="text-3xl font-black tracking-tight">
            Activate your account
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#666666]">
            Your physical ticket has already
            been paid for. Review your
            information and create your password
            to access the Bigger&apos;s Yard
            Guest Portal.
          </p>

          {/* VERIFYING INVITATION */}
          {checking && (
            <div
              role="status"
              className="mt-7 flex items-center gap-3 rounded-xl bg-[#f5f5f5] p-4 text-sm text-[#555555]"
            >
              <LoaderCircle
                size={19}
                className="animate-spin"
              />

              Verifying your invitation...
            </div>
          )}

          {/* ACTIVATION FORM */}
          {ready && (
            <form
              onSubmit={submit}
              className="mt-7 space-y-5"
            >
              {/* VERIFIED NOTICE */}
              <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-green-800">
                  <CheckCircle2 size={18} />
                  Invitation verified
                </div>

                <p className="mt-2 text-xs leading-5 text-green-800">
                  Your guest account is ready.
                  You do not need to pay again.
                </p>
              </div>

              {/* FULL NAME */}
              <label className="block text-sm font-bold">
                Full name

                <span className="relative block">
                  <UserRound
                    size={18}
                    className="pointer-events-none absolute left-4 top-6 text-[#888888]"
                  />

                  <input
                    type="text"
                    readOnly
                    value={guest.fullName}
                    className={`${inputClass} bg-[#f6f6f6] pl-11`}
                  />
                </span>
              </label>

              {/* EMAIL */}
              <label className="block text-sm font-bold">
                Login email address

                <span className="relative block">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-4 top-6 text-[#888888]"
                  />

                  <input
                    type="email"
                    readOnly
                    value={guest.email}
                    className={`${inputClass} bg-[#f6f6f6] pl-11`}
                  />
                </span>

                <span className="mt-2 block text-xs font-normal text-[#777777]">
                  Use this email address to log in.
                </span>
              </label>

              {/* NICKNAME */}
              <label className="block text-sm font-bold">
                Nickname
                <span className="ml-1 text-[#FF0000]">
                  *
                </span>

                <input
                  required
                  type="text"
                  minLength={3}
                  maxLength={30}
                  autoComplete="off"
                  className={inputClass}
                  placeholder="Your nickname"
                  value={guest.nickname}
                  onChange={(event) =>
                    setGuest((previous) => ({
                      ...previous,
                      nickname:
                        event.target.value,
                    }))
                  }
                />
              </label>

              {/* INSTAGRAM */}
              <label className="block text-sm font-bold">
                Instagram handle

                <span className="ml-2 text-xs font-normal text-[#888888]">
                  (optional)
                </span>

                <span className="relative block">
                  <AtSign
                    size={18}
                    className="pointer-events-none absolute left-4 top-6 text-[#888888]"
                  />

                  <input
                    type="text"
                    maxLength={31}
                    className={`${inputClass} pl-11`}
                    placeholder="@yourhandle"
                    value={guest.instagram}
                    onChange={(event) =>
                      setGuest((previous) => ({
                        ...previous,
                        instagram:
                          event.target.value,
                      }))
                    }
                  />
                </span>
              </label>

              {/* PASSWORD */}
              <div className="border-t border-[#eeeeee] pt-5">
                <p className="mb-4 text-xs font-black uppercase tracking-widest text-[#FF0000]">
                  Create your password
                </p>

                <label className="block text-sm font-bold">
                  New password

                  <input
                    required
                    type="password"
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    className={inputClass}
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(event) =>
                      setPassword(
                        event.target.value
                      )
                    }
                  />
                </label>

                <label className="mt-4 block text-sm font-bold">
                  Confirm password

                  <input
                    required
                    type="password"
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    className={inputClass}
                    placeholder="Enter your password again"
                    value={confirm}
                    onChange={(event) =>
                      setConfirm(
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              {/* SAVE BUTTON */}
              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#FF0000] px-6 py-4 text-sm font-black text-white transition hover:bg-[#dd0000] disabled:opacity-50"
              >
                {busy ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                    Saving your password...
                  </>
                ) : (
                  <>
                    Save Password & Continue
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ERROR OR STATUS */}
          {message && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
            >
              {message}
            </p>
          )}

          {/* LOGIN */}
          <Link
            href="/login"
            className="mt-6 block text-center text-sm font-bold text-[#555555] underline"
          >
            Go to Guest Login
          </Link>
        </div>
      </div>
    </main>
  );
}
