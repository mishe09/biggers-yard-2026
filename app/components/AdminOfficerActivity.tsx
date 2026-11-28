
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  Users,
  QrCode,
  Ticket,
  ShieldCheck,
  RefreshCw,
  Activity,
  AlertCircle,
  UserRoundCheck,
} from "lucide-react";

// ============================================
// TYPES
// ============================================

type OfficerRecord = {
  id: string;
  name: string;
  role: string;
  totalAdmitted: number;
  onlineAdmitted: number;
  physicalAdmitted: number;
  physicalRegistered: number;
};

type AdminReport = {
  success: boolean;

  totals: {
    totalAdmitted: number;
    onlineAdmitted: number;
    physicalAdmitted: number;
    unattributedAdmitted: number;
  };

  officers: OfficerRecord[];
  officerCount: number;
};

type SummaryCardProps = {
  title: string;
  value: number;
  description: string;
  icon: ReactNode;
};

// ============================================
// SUMMARY CARD
// ============================================

function SummaryCard({
  title,
  value,
  description,
  icon,
}: SummaryCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-[24px] border border-white/10 bg-[#18181b] p-5 transition hover:border-red-500/40 sm:p-6">

      {/* Decorative circular lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border border-red-500/30"
      >
        <div className="absolute inset-7 rounded-full border border-white/10" />
        <div className="absolute inset-14 rounded-full border border-red-500/20" />
      </div>

      <div className="relative z-10">

        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[.12em] text-white/60">
            {title}
          </p>

          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-[#ff3948]">
            {icon}
          </div>
        </div>

        <p className="mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl">
          {value.toLocaleString()}
        </p>

        <p className="mt-2 text-xs leading-5 text-white/45">
          {description}
        </p>

        <div className="mt-5 h-px bg-gradient-to-r from-[#ff2233] via-red-500/30 to-transparent" />
      </div>
    </div>
  );
}

// ============================================
// ADMIN OFFICER ACTIVITY
// ============================================

export default function AdminOfficerActivity() {
  const [data, setData] =
    useState<AdminReport | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  // ============================================
  // LOAD ALL OFFICER STATISTICS
  // ============================================

  const loadReport = useCallback(
    async (manual = false) => {
      if (manual) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await fetch(
          "/api/admin/officer-activity",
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
              "Could not load officer activity."
          );
        }

        setData(result as AdminReport);
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not load the report."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  // ============================================
  // ROLE DISPLAY
  // ============================================

  function roleLabel(role: string) {
    switch (role) {
      case "super_admin":
        return "Administrator";

      case "verification":
        return "Verification Officer";

      case "registration":
        return "Registration Officer";

      default:
        return "Officer";
    }
  }

  // ============================================
  // LOADING
  // ============================================

  if (loading && !data) {
    return (
      <section className="mt-8 rounded-[28px] border border-white/10 bg-[#18181b] p-8">
        <div className="flex items-center gap-3 text-sm font-semibold text-white/70">
          <RefreshCw
            size={20}
            className="animate-spin text-[#ff3948]"
          />
          Loading officer activity...
        </div>
      </section>
    );
  }

  // ============================================
  // DASHBOARD
  // ============================================

  return (
    <section className="relative mt-10 space-y-6 text-white">

      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[.2em] text-[#ff3948]">
            <Activity size={16} />
            Event entrance operations
          </p>

          <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
            Officer Performance
            <span className="text-[#ff2233]">
              .
            </span>
          </h2>

          <p className="mt-2 text-sm text-white/50">
            Combined admission statistics and
            individual staff performance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadReport(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:border-red-500/60 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              refreshing ? "animate-spin" : ""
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
          className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
        >
          <AlertCircle
            size={19}
            className="shrink-0"
          />
          {error}
        </div>
      )}

      {data && (
        <>
          {/* EVENT TOTALS */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total admitted"
              value={data.totals.totalAdmitted}
              description="All successful admissions for the event."
              icon={<Users size={20} />}
            />

            <SummaryCard
              title="Online admitted"
              value={data.totals.onlineAdmitted}
              description="Guests admitted with online tickets."
              icon={<QrCode size={20} />}
            />

            <SummaryCard
              title="Physical admitted"
              value={data.totals.physicalAdmitted}
              description="Guests admitted with physical tickets."
              icon={<Ticket size={20} />}
            />

            <SummaryCard
              title="Officers"
              value={data.officerCount}
              description="Registered registration and verification officers."
              icon={<ShieldCheck size={20} />}
            />
          </div>

          {/* UNASSIGNED ADMISSIONS */}
          {data.totals.unattributedAdmitted > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <AlertCircle
                size={20}
                className="shrink-0 text-amber-400"
              />

              <div>
                <p className="text-sm font-bold text-amber-200">
                  Previous admissions without an officer
                </p>

                <p className="mt-1 text-xs leading-6 text-white/60">
                  {
                    data.totals
                      .unattributedAdmitted
                  }{" "}
                  guest entries were recorded before
                  officer tracking was enabled. They
                  are included in the event total but
                  are not assigned to an officer.
                </p>
              </div>
            </div>
          )}

          {/* OFFICER PERFORMANCE TABLE */}
          <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#18181b]">

            {/* Decorative circles */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-red-500/20"
            >
              <div className="absolute inset-14 rounded-full border border-white/10" />
              <div className="absolute inset-28 rounded-full border border-red-500/15" />
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <UserRoundCheck
                  size={23}
                  className="text-[#ff3948]"
                />

                <div>
                  <h3 className="text-lg font-black">
                    Individual Officer Records
                  </h3>

                  <p className="mt-1 text-xs text-white/45">
                    Online admissions, physical
                    admissions, and registrations.
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white/70">
                {data.officers.length} accounts
              </span>
            </div>

            {data.officers.length === 0 ? (
              <div className="relative z-10 p-8 text-center text-sm text-white/50">
                No officer records available yet.
              </div>
            ) : (
              <div className="relative z-10 overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-sm">
                  <thead className="bg-black/30 text-[11px] uppercase tracking-wider text-white/50">
                    <tr>
                      <th className="px-5 py-4">
                        Officer
                      </th>

                      <th className="px-5 py-4 text-right">
                        Online admitted
                      </th>

                      <th className="px-5 py-4 text-right">
                        Physical admitted
                      </th>

                      <th className="px-5 py-4 text-right">
                        Total admitted
                      </th>

                      <th className="px-5 py-4 text-right">
                        Physical registered
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.officers.map((officer) => (
                      <tr
                        key={officer.id}
                        className="border-t border-white/10 transition hover:bg-white/5"
                      >
                        <td className="px-5 py-4">
                          <p className="font-bold text-white">
                            {officer.name}
                          </p>

                          <p className="mt-1 text-xs text-white/40">
                            {roleLabel(officer.role)}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-right text-white/75">
                          {officer.onlineAdmitted.toLocaleString()}
                        </td>

                        <td className="px-5 py-4 text-right text-white/75">
                          {officer.physicalAdmitted.toLocaleString()}
                        </td>

                        <td className="px-5 py-4 text-right font-black text-[#ff3948]">
                          {officer.totalAdmitted.toLocaleString()}
                        </td>

                        <td className="px-5 py-4 text-right font-semibold text-white">
                          {officer.physicalRegistered.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Summary */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-black/20 px-5 py-5 text-xs text-white/50 sm:px-7">
              <p>
                Event: Bigger&apos;s Yard Christmas 2026
              </p>

              <p>
                Data from verified admission records
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
