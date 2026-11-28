
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Download,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  Ticket,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import AdminOfficerActivity from "@/app/components/AdminOfficerActivity";

// ==========================================
// TYPES
// ==========================================

type Tab =
  | "overview"
  | "guests"
  | "finance"
  | "memorials";

type Stats = {
  registered: number;
  onlineRegistrations: number;
  physicalRegistrations: number;
  physicalSales: number;
  paidOnlineOrders: number;
  onlineRevenueKobo: number;
  physicalRevenueKobo: number;
  totalRevenueKobo: number;
  issuedTickets: number;
  checkedIn: number;
  memorials: number;
  pendingMemorials: number;
};

type Guest = {
  id: string;
  full_name: string | null;
  username: string | null;
  whatsapp: string | null;
  instagram: string | null;
  email: string | null;
  joined_at: string;
  source: "online" | "physical";
  ticket_status: "issued" | "pending";
};

type Sale = {
  reference: string;
  email: string;
  amount_kobo: number;
  paid_at: string;
  source: "online" | "physical";
};

type Memorial = {
  id: string;
  user_id: string;
  loved_one_name: string;
  relationship: string | null;
  message: string | null;
  review_status: "pending" | "reviewed";
  created_at: string;
  image_url: string | null;
};

type Day = {
  day: string;
  date: string;
  online: number;
  physical: number;
};

type Report = {
  adminName: string;
  stats: Stats;
  guests: Guest[];
  sales: Sale[];
  trend: Day[];
  memorials: Memorial[];
};

// ==========================================
// NAVIGATION
// ==========================================

const nav: {
  key: Tab;
  label: string;
  Icon: typeof LayoutDashboard;
}[] = [
  {
    key: "overview",
    label: "Overview",
    Icon: LayoutDashboard,
  },
  {
    key: "guests",
    label: "Registrations",
    Icon: Users,
  },
  {
    key: "finance",
    label: "Finance",
    Icon: Wallet,
  },
  {
    key: "memorials",
    label: "Honoured Loved Ones",
    Icon: Heart,
  },
];

// ==========================================
// FORMATTERS
// ==========================================

const zero = (value: unknown): number =>
  typeof value === "number" &&
  Number.isFinite(value)
    ? value
    : 0;

const money = (kobo: number) =>
  "₦" +
  (zero(kobo) / 100).toLocaleString("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

const date = (value: string) =>
  value
    ? new Date(value).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const display = (
  value: string | null | undefined
) => value?.trim() || "—";

// ==========================================
// DECORATIVE CIRCLES
// ==========================================

function Ornament({
  position = "right",
}: {
  position?: "left" | "right";
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -z-0 size-[460px] rounded-full border border-red-500/[.14] ${
        position === "right"
          ? "-right-56 -top-64"
          : "-bottom-64 -left-60"
      }`}
    >
      <div className="absolute inset-9 rounded-full border border-white/[.10]" />
      <div className="absolute inset-[78px] rounded-full border border-red-500/[.13]" />
      <div className="absolute inset-[125px] rounded-full border border-white/[.09]" />
    </div>
  );
}

// ==========================================
// METRIC CARD
// ==========================================

function Metric({
  icon: Icon,
  label,
  value,
  detail,
  accent = false,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  detail: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`relative isolate overflow-hidden rounded-[24px] border p-5 sm:p-6 ${
        accent
          ? "border-[#d92837]/35 bg-[#230c13]"
          : "border-white/[.11] bg-[#151519]"
      }`}
    >
      <Ornament />

      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[.13em] text-white/50">
          {label}
        </span>

        <div
          className={`flex size-10 items-center justify-center rounded-xl border ${
            accent
              ? "border-red-400/30 bg-red-500/15 text-red-300"
              : "border-white/10 bg-white/5 text-white/60"
          }`}
        >
          <Icon size={19} />
        </div>
      </div>

      <div className="relative z-10 mt-6 break-words text-3xl font-black tracking-tight sm:text-[36px]">
        {value}
      </div>

      <p className="relative z-10 mt-2 text-xs text-white/45">
        {detail}
      </p>
    </div>
  );
}

// ==========================================
// STATUS
// ==========================================

function Status({
  children,
  variant = "neutral",
}: {
  children: ReactNode;
  variant?: "neutral" | "green" | "red";
}) {
  const style =
    variant === "green"
      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
      : variant === "red"
      ? "border-red-500/25 bg-red-500/10 text-red-300"
      : "border-white/10 bg-white/5 text-white/60";

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.08em] ${style}`}
    >
      {children}
    </span>
  );
}

// ==========================================
// SECTION PANEL
// ==========================================

function Panel({
  title,
  subtitle,
  children,
  right,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-[25px] border border-white/[.09] bg-[#151519] p-5 sm:p-6">
      <Ornament />

      <div className="relative z-10 mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-black tracking-tight sm:text-xl">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-1 text-xs text-white/45">
              {subtitle}
            </p>
          )}
        </div>

        {right}
      </div>

      <div className="relative z-10">
        {children}
      </div>
    </section>
  );
}

// ==========================================
// SALES CHART
// ==========================================

function Trend({ data }: { data: Day[] }) {
  const max = Math.max(
    1,
    ...data.map(
      (item) =>
        zero(item.online) + zero(item.physical)
    )
  );

  return (
    <div>
      <div
        className="flex h-52 items-end gap-1.5 sm:gap-2.5"
        role="img"
        aria-label="Paid ticket sales in the past fourteen days"
      >
        {data.map((item, index) => {
          const onlineHeight = Math.max(
            item.online ? 3 : 0,
            (zero(item.online) / max) * 100
          );

          const physicalHeight = Math.max(
            item.physical ? 3 : 0,
            (zero(item.physical) / max) * 100
          );

          return (
            <div
              key={item.date || index}
              title={`${item.day}: ${item.online} online, ${item.physical} physical`}
              className="group flex h-full min-w-0 flex-1 flex-col justify-end gap-0.5"
            >
              <div
                className="w-full rounded-t-sm bg-white/65 transition group-hover:bg-white"
                style={{
                  height: `${physicalHeight}%`,
                }}
              />

              <div
                className="w-full rounded-t-sm bg-[#f12539] transition group-hover:bg-[#ff6473]"
                style={{
                  height: `${onlineHeight}%`,
                }}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex justify-between text-[10px] text-white/35">
        <span>
          {data[0]?.day || "14 days ago"}
        </span>
        <span>
          {data.at(-1)?.day || "Today"}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-white/60">
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#f12539]" />
          Online paid
        </span>

        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-white/65" />
          Physical sold
        </span>
      </div>
    </div>
  );
}

// ==========================================
// MAIN ADMIN DASHBOARD
// ==========================================

export default function AdminDashboard() {
  const router = useRouter();

  const [report, setReport] =
    useState<Report | null>(null);

  const [tab, setTab] =
    useState<Tab>("overview");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [mobileMenu, setMobileMenu] =
    useState(false);

  const [busyId, setBusyId] = useState("");
  const [signingOut, setSigningOut] =
    useState(false);

  // ==========================================
  // LOAD ADMIN DATA
  // ==========================================

  const refresh = useCallback(async () => {
    setError("");

    try {
      const response = await fetch(
        "/api/admin/dashboard",
        {
          cache: "no-store",
          credentials: "same-origin",
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        if (
          response.status === 401 ||
          response.status === 403
        ) {
          router.replace("/admin/login");
          return;
        }

        throw new Error(
          result?.error ||
            `Dashboard returned HTTP ${response.status}`
        );
      }

      setReport(result as Report);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not load admin data."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // ==========================================
  // SEARCH
  // ==========================================

  const guests = useMemo(
    () =>
      (report?.guests ?? []).filter((guest) =>
        [
          guest.full_name,
          guest.username,
          guest.email,
          guest.whatsapp,
        ].some((value) =>
          (value || "")
            .toLowerCase()
            .includes(query.toLowerCase())
        )
      ),
    [report, query]
  );

  const memorials = useMemo(
    () =>
      (report?.memorials ?? []).filter(
        (memorial) =>
          [
            memorial.loved_one_name,
            memorial.relationship,
            memorial.message,
          ].some((value) =>
            (value || "")
              .toLowerCase()
              .includes(query.toLowerCase())
          )
      ),
    [report, query]
  );

  const stats = report?.stats;

  // ==========================================
  // ADMIN LOGOUT
  // ==========================================

  async function signOut() {
    setSigningOut(true);

    try {
      const { error: signOutError } =
        await createClient("admin").auth.signOut();

      if (signOutError) {
        throw signOutError;
      }

      window.location.assign("/admin/login");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not sign out."
      );

      setSigningOut(false);
    }
  }

  // ==========================================
  // REVIEW MEMORIAL
  // ==========================================

  async function markReviewed(id: string) {
    setBusyId(id);

    try {
      const response = await fetch(
        "/api/admin/memorials",
        {
          method: "PATCH",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id,
            review_status: "reviewed",
          }),
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.error ||
            "Could not update memorial."
        );
      }

      await refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not update memorial."
      );
    } finally {
      setBusyId("");
    }
  }

  // ==========================================
  // EXPORT GUESTS
  // ==========================================

  function exportGuests() {
    if (!report) return;

    const escapeCSV = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = [
      [
        "Name",
        "Email",
        "Username",
        "WhatsApp",
        "Source",
        "Ticket",
        "Registered",
      ],
      ...guests.map((guest) => [
        guest.full_name,
        guest.email,
        guest.username,
        guest.whatsapp,
        guest.source,
        guest.ticket_status,
        guest.joined_at,
      ]),
    ];

    const csv =
      "\uFEFF" +
      rows
        .map((row) =>
          row.map(escapeCSV).join(",")
        )
        .join("\r\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download =
      "biggers-yard-registrations.csv";

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
  }

  // ==========================================
  // PAGE TITLES
  // ==========================================

  const titles: Record<Tab, string> = {
    overview: "Event overview",
    guests: "Guest registrations",
    finance: "Payments & revenue",
    memorials: "Loved ones to honour",
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <main className="min-h-screen bg-[#0b0b0e] font-sans text-white">
      <div className="mx-auto flex min-h-screen max-w-[1760px]">

        {/* DESKTOP SIDEBAR */}
        <aside className="sticky top-0 hidden h-screen w-[252px] shrink-0 flex-col border-r border-white/[.09] bg-[#0f0f12] p-5 lg:flex">

          <Link
            href="/"
            className="block border-b border-white/10 px-2 pb-8 pt-4"
          >
            <span className="text-[21px] font-black tracking-[-.06em]">
              BIGGER&apos;S{" "}
              <span className="text-[#ff253a]">
                YARD
              </span>
            </span>

            <span className="mt-1 block text-[10px] font-black uppercase tracking-[.23em] text-white/35">
              Command centre / 2026
            </span>
          </Link>

          <p className="px-3 pb-3 pt-8 text-[10px] font-extrabold uppercase tracking-[.2em] text-white/30">
            Workspace
          </p>

          <div className="space-y-1">
            {nav.map(
              ({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTab(key);
                    setQuery("");
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-[13px] font-bold transition ${
                    tab === key
                      ? "bg-[#ff253a] text-white"
                      : "text-white/50 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} />
                    {label}
                  </span>

                  {tab === key && (
                    <ChevronRight size={15} />
                  )}
                </button>
              )
            )}
          </div>

          <div className="mt-auto rounded-[22px] border border-red-500/20 bg-red-600/[.07] p-4">
            <div className="flex items-center gap-2 text-xs font-black text-red-300">
              <ShieldCheck size={16} />
              Admin workspace
            </div>

            <p className="mt-2 break-words text-xs leading-5 text-white/45">
              {display(report?.adminName)}
            </p>

            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              className="mt-5 flex items-center gap-2 text-xs font-bold text-white/65 hover:text-white"
            >
              <LogOut size={15} />
              {signingOut
                ? "Signing out..."
                : "Sign out"}
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="min-w-0 flex-1">

          {/* HEADER */}
          <header className="sticky top-0 z-30 flex min-h-[75px] items-center justify-between gap-3 border-b border-white/[.08] bg-[#0b0b0e]/95 px-4 backdrop-blur-xl sm:px-7 xl:px-10">

            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() =>
                  setMobileMenu((value) => !value)
                }
                className="rounded-xl border border-white/10 p-2.5 lg:hidden"
              >
                {mobileMenu ? (
                  <X size={20} />
                ) : (
                  <Menu size={20} />
                )}
              </button>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#f84554]">
                  Christmas 2026 / Admin
                </p>

                <p className="truncate text-base font-black sm:text-lg">
                  {titles[tab]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[10px] font-black uppercase tracking-[.12em] text-emerald-300 sm:flex">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Dashboard
              </span>

              <button
                type="button"
                aria-label="Refresh dashboard"
                title="Refresh data"
                onClick={() => void refresh()}
                className="rounded-xl border border-white/10 p-3 text-white/60 hover:text-white"
              >
                <RefreshCw size={17} />
              </button>

              <button
                type="button"
                onClick={signOut}
                className="rounded-xl border border-white/10 p-3 text-white/60 hover:text-white lg:hidden"
              >
                <LogOut size={17} />
              </button>
            </div>
          </header>

          {/* MOBILE MENU */}
          {mobileMenu && (
            <nav className="z-20 border-b border-white/10 bg-[#111115] p-3 lg:hidden">
              {nav.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTab(key);
                    setMobileMenu(false);
                    setQuery("");
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl p-3 text-sm font-bold ${
                    tab === key
                      ? "bg-red-600"
                      : "text-white/60"
                  }`}
                >
                  <Icon size={17} />
                  {label}
                </button>
              ))}
            </nav>
          )}

          {/* BODY */}
          <div className="relative isolate overflow-hidden px-4 pb-16 pt-8 sm:px-7 xl:px-10">

            {/* Background lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-52 -top-52 -z-10 size-[720px] rounded-full border border-red-500/[.08]"
            >
              <div className="absolute inset-12 rounded-full border border-white/[.06]" />
              <div className="absolute inset-28 rounded-full border border-red-500/[.08]" />
              <div className="absolute inset-52 rounded-full border border-white/[.05]" />
            </div>

            {loading && (
              <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm text-white/50">
                <RefreshCw
                  className="animate-spin"
                  size={18}
                />
                Loading admin dashboard...
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-200"
              >
                <span>{error}</span>

                <button
                  type="button"
                  onClick={() => void refresh()}
                  className="font-black underline"
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && report && (
              <>
                {/* PAGE HEADING */}
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#ff3948]">
                      Bigger&apos;s Yard / Event operations
                    </p>

                    <h1 className="mt-2 text-3xl font-black tracking-[-.04em] sm:text-4xl">
                      {tab === "overview" ? (
                        <>
                          The{" "}
                          <span className="text-[#ff3448]">
                            Big Picture.
                          </span>
                        </>
                      ) : (
                        titles[tab]
                      )}
                    </h1>

                    <p className="mt-3 text-sm text-white/45">
                      Real records from Supabase · Friday,
                      25 December 2026 · Makurdi
                    </p>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/65">
                    <CalendarDays size={14} />
                    25 DEC 2026
                  </div>
                </div>

                {/* SUMMARY METRICS */}
                {(tab === "overview" ||
                  tab === "finance") && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

                    <Metric
                      icon={Users}
                      label="Registered guests"
                      value={zero(
                        stats?.registered
                      ).toLocaleString()}
                      detail={`${zero(
                        stats?.onlineRegistrations
                      )} online · ${zero(
                        stats?.physicalRegistrations
                      )} physical`}
                    />

                    <Metric
                      icon={Ticket}
                      label="Online paid tickets"
                      value={zero(
                        stats?.paidOnlineOrders
                      ).toLocaleString()}
                      detail={`${zero(
                        stats?.issuedTickets
                      )} unique QR tickets issued`}
                    />

                    <Metric
                      icon={Wallet}
                      label="Total revenue"
                      value={money(
                        zero(stats?.totalRevenueKobo)
                      )}
                      detail="Verified online + recorded physical"
                      accent
                    />

                    <Metric
                      icon={Heart}
                      label="Honour submissions"
                      value={zero(
                        stats?.memorials
                      ).toLocaleString()}
                      detail={`${zero(
                        stats?.pendingMemorials
                      )} awaiting review`}
                    />
                  </div>
                )}

                {/* =====================================
                    OVERVIEW SECTION
                   ===================================== */}

                {tab === "overview" && (
                  <>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">

                      <Metric
                        icon={CreditCard}
                        label="Physical tickets sold"
                        value={zero(
                          stats?.physicalSales
                        ).toLocaleString()}
                        detail="Recorded physical sales"
                      />

                      <Metric
                        icon={CheckCircle2}
                        label="Guests checked in"
                        value={zero(
                          stats?.checkedIn
                        ).toLocaleString()}
                        detail="All online and physical ticket entries"
                      />

                      <Metric
                        icon={Activity}
                        label="Physical revenue"
                        value={money(
                          zero(
                            stats?.physicalRevenueKobo
                          )
                        )}
                        detail="Sales logged by registration staff"
                      />
                    </div>

                    {/* SALES AND REVENUE */}
                    <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.45fr_1fr]">

                      <Panel
                        title="Sales pulse"
                        subtitle="Completed paid sales · Last 14 days"
                        right={
                          <Status>14 days</Status>
                        }
                      >
                        <Trend
                          data={report.trend ?? []}
                        />
                      </Panel>

                      <Panel
                        title="Revenue breakdown"
                        subtitle="Verified and recorded amounts"
                      >
                        <div className="mt-3 space-y-6">

                          <div>
                            <div className="mb-2 flex justify-between gap-3 text-xs">
                              <span className="text-white/55">
                                Online payments
                              </span>

                              <strong>
                                {money(
                                  zero(
                                    stats?.onlineRevenueKobo
                                  )
                                )}
                              </strong>
                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-[#f12539]"
                                style={{
                                  width: `${
                                    stats?.totalRevenueKobo
                                      ? (zero(
                                          stats.onlineRevenueKobo
                                        ) /
                                          stats.totalRevenueKobo) *
                                        100
                                      : 0
                                  }%`,
                                }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="mb-2 flex justify-between gap-3 text-xs">
                              <span className="text-white/55">
                                Physical sales
                              </span>

                              <strong>
                                {money(
                                  zero(
                                    stats?.physicalRevenueKobo
                                  )
                                )}
                              </strong>
                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-white/75"
                                style={{
                                  width: `${
                                    stats?.totalRevenueKobo
                                      ? (zero(
                                          stats.physicalRevenueKobo
                                        ) /
                                          stats.totalRevenueKobo) *
                                        100
                                      : 0
                                  }%`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="flex items-end justify-between border-t border-white/10 pt-5">
                            <span className="text-sm text-white/50">
                              Total collected
                            </span>

                            <span className="text-2xl font-black">
                              {money(
                                zero(
                                  stats?.totalRevenueKobo
                                )
                              )}
                            </span>
                          </div>
                        </div>
                      </Panel>
                    </div>

                    {/* RECENT REGISTRATIONS */}
                    <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">

                      <Panel
                        title="Recent registrations"
                        subtitle="Latest guest accounts"
                        right={
                          <button
                            type="button"
                            onClick={() =>
                              setTab("guests")
                            }
                            className="flex items-center gap-1 text-xs font-bold text-red-300"
                          >
                            View all
                            <ArrowRight size={14} />
                          </button>
                        }
                      >
                        <div className="space-y-3">
                          {report.guests
                            .slice(0, 5)
                            .map((guest) => (
                              <div
                                key={guest.id}
                                className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[.025] p-3"
                              >
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-sm font-black">
                                  {(
                                    guest.full_name ||
                                    guest.email ||
                                    "G"
                                  )
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-bold">
                                    {display(
                                      guest.full_name
                                    )}
                                  </p>

                                  <p className="truncate text-xs text-white/40">
                                    {guest.email}
                                  </p>
                                </div>

                                <Status
                                  variant={
                                    guest.ticket_status ===
                                    "issued"
                                      ? "green"
                                      : "neutral"
                                  }
                                >
                                  {guest.ticket_status}
                                </Status>
                              </div>
                            ))}

                          {!report.guests.length && (
                            <p className="py-8 text-center text-sm text-white/40">
                              No registrations yet.
                            </p>
                          )}
                        </div>
                      </Panel>

                      {/* MEMORIAL PREVIEW */}
                      <Panel
                        title="Memorial gallery"
                        subtitle="Private submissions for admin review"
                        right={
                          <button
                            type="button"
                            onClick={() =>
                              setTab("memorials")
                            }
                            className="flex items-center gap-1 text-xs font-bold text-red-300"
                          >
                            View gallery
                            <ArrowRight size={14} />
                          </button>
                        }
                      >
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                          {report.memorials
                            .slice(0, 6)
                            .map((memorial) => (
                              <div
                                key={memorial.id}
                                className="overflow-hidden rounded-xl border border-white/10 bg-white/5"
                              >
                                <div className="aspect-square bg-[#27272b]">
                                  {memorial.image_url ? (
                                    <img
                                      src={
                                        memorial.image_url
                                      }
                                      alt={`Memorial for ${memorial.loved_one_name}`}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full items-center justify-center text-white/25">
                                      <Heart size={26} />
                                    </div>
                                  )}
                                </div>

                                <p className="truncate p-2 text-xs font-bold">
                                  {
                                    memorial.loved_one_name
                                  }
                                </p>
                              </div>
                            ))}

                          {!report.memorials.length && (
                            <div className="col-span-full py-8 text-center text-sm text-white/40">
                              No memorial submissions yet.
                            </div>
                          )}
                        </div>
                      </Panel>
                    </div>
                  </>
                )}

                {/* =====================================
                    OFFICER PERFORMANCE
                    NEW COMPONENT FROM FILE 8
                   ===================================== */}

                {tab === "overview" && (
                  <AdminOfficerActivity />
                )}

                {/* =====================================
                    GUEST REGISTRATIONS
                   ===================================== */}

                {tab === "guests" && (
                  <Panel
                    title="Guest directory"
                    subtitle={`Showing the latest ${report.guests.length} guest profiles of ${stats?.registered ?? 0} registered accounts`}
                    right={
                      <button
                        type="button"
                        onClick={exportGuests}
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-bold hover:bg-white/5"
                      >
                        <Download size={14} />
                        Export visible CSV
                      </button>
                    }
                  >
                    <div className="relative mb-5 max-w-md">
                      <Search
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                      />

                      <input
                        value={query}
                        onChange={(event) =>
                          setQuery(
                            event.target.value
                          )
                        }
                        placeholder="Search name, email, username, phone"
                        className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-red-500"
                      />
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[780px] text-left">
                        <thead>
                          <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-[.15em] text-white/35">
                            <th className="pb-4 pr-4">
                              Guest
                            </th>
                            <th className="pb-4 pr-4">
                              Username
                            </th>
                            <th className="pb-4 pr-4">
                              WhatsApp
                            </th>
                            <th className="pb-4 pr-4">
                              Source
                            </th>
                            <th className="pb-4 pr-4">
                              Ticket
                            </th>
                            <th className="pb-4">
                              Joined
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {guests.map((guest) => (
                            <tr
                              key={guest.id}
                              className="border-b border-white/[.07] text-xs"
                            >
                              <td className="py-4 pr-4">
                                <p className="font-bold">
                                  {display(
                                    guest.full_name
                                  )}
                                </p>

                                <p className="mt-1 text-white/40">
                                  {display(
                                    guest.email
                                  )}
                                </p>
                              </td>

                              <td className="py-4 pr-4 text-white/65">
                                {display(
                                  guest.username
                                )}
                              </td>

                              <td className="py-4 pr-4 text-white/65">
                                {display(
                                  guest.whatsapp
                                )}
                              </td>

                              <td className="py-4 pr-4">
                                <Status>
                                  {guest.source}
                                </Status>
                              </td>

                              <td className="py-4 pr-4">
                                <Status
                                  variant={
                                    guest.ticket_status ===
                                    "issued"
                                      ? "green"
                                      : "neutral"
                                  }
                                >
                                  {
                                    guest.ticket_status
                                  }
                                </Status>
                              </td>

                              <td className="py-4 text-white/50">
                                {date(
                                  guest.joined_at
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {!guests.length && (
                        <p className="p-8 text-center text-sm text-white/40">
                          No matching guests.
                        </p>
                      )}
                    </div>

                    <p className="mt-5 text-xs text-white/35">
                      The table and CSV show up to
                      the latest 150 guests.
                      Summary counts include all records.
                    </p>
                  </Panel>
                )}

                {/* =====================================
                    FINANCE
                   ===================================== */}

                {tab === "finance" && (
                  <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">

                    <Panel
                      title="Payment activity"
                      subtitle="Latest 100 verified online payments and physical sales"
                    >
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[530px] text-left">

                          <thead>
                            <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-white/35">
                              <th className="pb-4">
                                Reference / Buyer
                              </th>
                              <th className="pb-4">
                                Source
                              </th>
                              <th className="pb-4">
                                Amount
                              </th>
                              <th className="pb-4">
                                Date
                              </th>
                            </tr>
                          </thead>

                          <tbody>
                            {report.sales.map(
                              (sale, index) => (
                                <tr
                                  key={`${sale.reference}-${index}`}
                                  className="border-b border-white/[.07] text-xs"
                                >
                                  <td className="max-w-[220px] py-4 pr-4">
                                    <p className="truncate font-bold">
                                      {sale.reference}
                                    </p>

                                    <p className="mt-1 truncate text-white/40">
                                      {sale.email}
                                    </p>
                                  </td>

                                  <td className="py-4 pr-4">
                                    <Status>
                                      {sale.source}
                                    </Status>
                                  </td>

                                  <td className="py-4 pr-4 font-black">
                                    {money(
                                      sale.amount_kobo
                                    )}
                                  </td>

                                  <td className="py-4 text-white/50">
                                    {date(
                                      sale.paid_at
                                    )}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>

                        {!report.sales.length && (
                          <p className="p-8 text-center text-sm text-white/40">
                            No paid transactions recorded yet.
                          </p>
                        )}
                      </div>
                    </Panel>

                    <Panel
                      title="Collection summary"
                      subtitle="Payments recorded by the database"
                    >
                      <div className="space-y-4">

                        <div className="flex justify-between gap-3 rounded-xl border border-white/10 p-4">
                          <span className="text-sm text-white/50">
                            Online
                          </span>

                          <strong>
                            {money(
                              zero(
                                stats?.onlineRevenueKobo
                              )
                            )}
                          </strong>
                        </div>

                        <div className="flex justify-between gap-3 rounded-xl border border-white/10 p-4">
                          <span className="text-sm text-white/50">
                            Physical
                          </span>

                          <strong>
                            {money(
                              zero(
                                stats?.physicalRevenueKobo
                              )
                            )}
                          </strong>
                        </div>

                        <div className="flex justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
                          <span className="text-sm font-bold">
                            Combined
                          </span>

                          <strong>
                            {money(
                              zero(
                                stats?.totalRevenueKobo
                              )
                            )}
                          </strong>
                        </div>

                        <p className="text-xs leading-6 text-white/40">
                          This reports paid online
                          orders and physical sales
                          entered in the database.
                          It does not include pending
                          payments or unrecorded cash
                          sales.
                        </p>
                      </div>
                    </Panel>
                  </div>
                )}

                {/* =====================================
                    MEMORIAL GALLERY
                   ===================================== */}

                {tab === "memorials" && (
                  <Panel
                    title="Memorial submissions"
                    subtitle="Only administrators can view these private guest submissions"
                    right={
                      <Status variant="red">
                        {stats?.pendingMemorials ?? 0} pending
                      </Status>
                    }
                  >
                    <div className="relative mb-6 max-w-md">
                      <Search
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                      />

                      <input
                        value={query}
                        onChange={(event) =>
                          setQuery(
                            event.target.value
                          )
                        }
                        placeholder="Search names, relationships, messages"
                        className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-11 pr-4 text-sm outline-none placeholder:text-white/30 focus:border-red-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">

                      {memorials.map((memorial) => (
                        <article
                          key={memorial.id}
                          className="relative isolate overflow-hidden rounded-[20px] border border-white/10 bg-[#1d1d21]"
                        >
                          <Ornament />

                          <div className="relative z-10 aspect-[16/10] overflow-hidden bg-[#2c2c31]">
                            {memorial.image_url ? (
                              <img
                                className="h-full w-full object-cover"
                                src={
                                  memorial.image_url
                                }
                                alt={`Submitted portrait of ${memorial.loved_one_name}`}
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-white/25">
                                <Heart size={46} />
                              </div>
                            )}
                          </div>

                          <div className="relative z-10 p-5">

                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-lg font-black">
                                {
                                  memorial.loved_one_name
                                }
                              </h3>

                              <Status
                                variant={
                                  memorial.review_status ===
                                  "reviewed"
                                    ? "green"
                                    : "red"
                                }
                              >
                                {
                                  memorial.review_status
                                }
                              </Status>
                            </div>

                            <p className="mt-1 text-xs text-white/50">
                              {display(
                                memorial.relationship
                              )}{" "}
                              ·{" "}
                              {date(
                                memorial.created_at
                              )}
                            </p>

                            {memorial.message && (
                              <p className="mt-4 whitespace-pre-line text-sm leading-6 text-white/70">
                                {memorial.message}
                              </p>
                            )}

                            <div className="mt-5 border-t border-white/10 pt-4">
                              {memorial.review_status ===
                              "pending" ? (
                                <button
                                  type="button"
                                  disabled={
                                    busyId === memorial.id
                                  }
                                  onClick={() =>
                                    void markReviewed(
                                      memorial.id
                                    )
                                  }
                                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#f12539] px-4 py-3 text-xs font-black transition hover:bg-red-700 disabled:opacity-50"
                                >
                                  <CheckCircle2 size={16} />

                                  {busyId === memorial.id
                                    ? "Saving..."
                                    : "Mark as reviewed"}
                                </button>
                              ) : (
                                <p className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                                  <CheckCircle2 size={16} />
                                  Reviewed by admin
                                </p>
                              )}
                            </div>
                          </div>
                        </article>
                      ))}

                      {!memorials.length && (
                        <p className="col-span-full py-10 text-center text-sm text-white/40">
                          No memorial submissions found.
                        </p>
                      )}
                    </div>

                    <p className="mt-5 text-xs text-white/35">
                      The gallery shows the latest
                      100 submissions. Photos use
                      temporary private URLs, which
                      expire after five minutes.
                      Refresh the dashboard to reload
                      them.
                    </p>
                  </Panel>
                )}

                {/* FOOTER */}
                <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/30">
                  <span>
                    © 2026 Bigger&apos;s Yard ·
                    Private admin workspace
                  </span>

                  <span>
                    Makurdi, Nigeria
                  </span>
                </footer>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
