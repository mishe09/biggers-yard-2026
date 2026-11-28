
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Users,
  QrCode,
  Ticket,
  UserPlus,
  RefreshCw,
  Clock3,
  Activity,
  AlertCircle,
} from "lucide-react";

// ============================================
// TYPES
// ============================================

type RecentAdmission = {
  id: string;
  guest_name: string | null;
  source: "online" | "physical";
  checked_in_at: string;
};

type OfficerDashboardResponse = {
  success: boolean;

  officer: {
    id: string;
    name: string;
    email: string;
    role: string;
  };

  totals: {
    totalAdmitted: number;
    onlineAdmitted: number;
    physicalAdmitted: number;
    physicalRegistered: number;
  };

  recent: RecentAdmission[];
};

type StatCardProps = {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
};

// ============================================
// STATISTICS CARD
// ============================================

function StatCard({
  label,
  value,
  description,
  icon,
}: StatCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-[22px] border border-[#e9e9e9] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-6">
      {/* Futuristic circular lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full border border-red-200"
      >
        <div className="absolute inset-6 rounded-full border border-black/10" />
        <div className="absolute inset-12 rounded-full border border-red-100" />
      </div>

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[.12em] text-[#666]">
            {label}
          </p>

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-[#FF0000]">
            {icon}
          </div>
        </div>

        <p className="mt-4 text-4xl font-black tracking-tight text-[#111] sm:text-5xl">
          {value.toLocaleString()}
        </p>

        <p className="mt-2 text-xs leading-5 text-[#777]">
          {description}
        </p>

        <div className="mt-5 h-px w-full bg-gradient-to-r from-[#FF0000] via-red-200 to-transparent" />
      </div>
    </div>
  );
}

// ============================================
// MAIN OFFICER ACTIVITY COMPONENT
// ============================================

export default function OfficerActivity() {
  const [data, setData] =
    useState<OfficerDashboardResponse | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  // ============================================
  // LOAD OFFICER REPORT
  // ============================================

  const loadDashboard = useCallback(
    async (manual = false) => {
      if (manual) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await fetch(
          "/api/verify/dashboard",
          {
            method: "GET",
            cache: "no-store",
            credentials: "same-origin",
          }
        );

        const result = await response
          .json()
          .catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            result.error ||
              "Could not load officer statistics."
          );
        }

        setData(
          result as OfficerDashboardResponse
        );
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Dashboard request failed."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  // ============================================
  // DATE FORMAT
  // ============================================

  function formatDate(value: string) {
    const date = new Date(value);

    if (
      Number.isNaN(date.getTime())
    ) {
      return "Unknown time";
    }

    return date.toLocaleString(
      "en-NG",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  }

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading && !data) {
    return (
      <section className="mt-8 rounded-[28px] border border-[#e9e9e9] bg-white p-8">
        <div className="flex items-center gap-3 text-sm font-semibold text-[#666]">
          <RefreshCw
            size={19}
            className="animate-spin text-[#FF0000]"
          />

          Loading your officer dashboard...
        </div>
      </section>
    );
  }

  // ============================================
  // MAIN DASHBOARD
  // ============================================

  return (
    <section className="relative mt-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[.2em] text-[#FF0000]">
            <Activity size={16} />
            Personal performance
          </p>

          <h2 className="mt-2 text-2xl font-black tracking-tight text-[#111] sm:text-3xl">
            My Officer Dashboard
            <span className="text-[#FF0000]">
              .
            </span>
          </h2>

          <p className="mt-2 text-sm text-[#777]">
            Your registration and admission
            records for Christmas 2026.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            void loadDashboard(true)
          }
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-full border border-[#ddd] bg-white px-5 py-3 text-sm font-bold text-[#111] transition hover:border-[#FF0000] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />

          {refreshing
            ? "Refreshing..."
            : "Refresh"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle
            size={19}
            className="shrink-0"
          />

          <p>{error}</p>
        </div>
      )}

      {/* Statistics */}
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total admitted"
              value={
                data.totals.totalAdmitted
              }
              description="Guests you admitted at the entrance."
              icon={<Users size={20} />}
            />

            <StatCard
              label="Online admitted"
              value={
                data.totals.onlineAdmitted
              }
              description="Online paid-ticket guests admitted by you."
              icon={<QrCode size={20} />}
            />

            <StatCard
              label="Physical admitted"
              value={
                data.totals.physicalAdmitted
              }
              description="Physical ticket guests admitted by you."
              icon={<Ticket size={20} />}
            />

            <StatCard
              label="Physical registered"
              value={
                data.totals.physicalRegistered
              }
              description="Physical ticket buyers you registered."
              icon={<UserPlus size={20} />}
            />
          </div>

          {/* Recent admissions */}
          <div className="relative overflow-hidden rounded-[26px] border border-[#e9e9e9] bg-white shadow-sm">

            {/* Decorative rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-red-100"
            >
              <div className="absolute inset-10 rounded-full border border-black/10" />
              <div className="absolute inset-20 rounded-full border border-red-100" />
            </div>

            <div className="relative z-10 border-b border-[#eee] p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <Clock3
                  className="text-[#FF0000]"
                  size={22}
                />

                <div>
                  <h3 className="text-lg font-black text-[#111]">
                    Recent Admissions
                  </h3>

                  <p className="mt-1 text-xs text-[#777]">
                    Your 20 most recent guest
                    entries.
                  </p>
                </div>
              </div>
            </div>

            {data.recent.length === 0 ? (
              <div className="relative z-10 p-8 text-center text-sm text-[#777]">
                No admissions recorded yet.
                Guests you admit will appear
                here.
              </div>
            ) : (
              <div className="relative z-10 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="bg-[#fafafa] text-xs uppercase tracking-wide text-[#777]">
                    <tr>
                      <th className="px-5 py-4">
                        Guest
                      </th>

                      <th className="px-5 py-4">
                        Ticket
                      </th>

                      <th className="px-5 py-4">
                        Entry time
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.recent.map(
                      (item) => (
                        <tr
                          key={item.id}
                          className="border-t border-[#eee]"
                        >
                          <td className="px-5 py-4 font-semibold text-[#111]">
                            {item.guest_name ||
                              "Registered Guest"}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                item.source ===
                                "physical"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-[#f1f1f1] text-[#333]"
                              }`}
                            >
                              {item.source ===
                              "physical"
                                ? "Physical"
                                : "Online"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-[#666]">
                            {formatDate(
                              item.checked_in_at
                            )}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
