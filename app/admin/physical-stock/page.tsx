
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Printer,
  Ticket,
  Download,
} from "lucide-react";

type Stock = {
  serial: string;
  validation_code: string;
};

export default function PhysicalStockPage() {
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tickets, setTickets] = useState<Stock[]>([]);

  async function generate() {
    setBusy(true);
    setError("");
    setTickets([]);

    try {
      const response = await fetch(
        "/api/admin/physical-batch",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ count }),
        }
      );

      const data = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || "Could not generate tickets"
        );
      }

      setTickets(data.tickets || []);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Batch creation failed"
      );
    } finally {
      setBusy(false);
    }
  }

  function downloadCSV() {
    if (!tickets.length) return;

    const rows = [
      "serial,validation_code",
      ...tickets.map(
        (ticket) =>
          `${ticket.serial},${ticket.validation_code}`
      ),
    ];

    const blob = new Blob(
      [rows.join("\r\n")],
      { type: "text/csv;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download =
      "biggers-yard-confidential-physical-tickets.csv";

    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa] px-4 py-12 text-[#111]">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-4 h-[580px] w-[580px] rounded-full border border-red-200"
      >
        <div className="absolute inset-16 rounded-full border border-black/10" />
        <div className="absolute inset-32 rounded-full border border-red-100" />
      </div>

      <div className="relative mx-auto max-w-5xl">
        <Link
          href="/admin"
          className="text-sm font-bold text-[#FF0000] underline"
        >
          Back to Admin Dashboard
        </Link>

        <p className="mt-10 text-xs font-black tracking-[.2em] text-[#FF0000]">
          BIGGER&apos;S YARD · ADMIN STOCK
        </p>

        <h1 className="mt-2 text-4xl font-black">
          Physical ticket batches
          <span className="text-[#FF0000]">.</span>
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#666]">
          Generate printed ticket serials and
          matching secret validation codes.
          Each serial can be activated once.
        </p>

        <div className="mt-8 rounded-[28px] border border-[#e6e6e6] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <Ticket className="text-[#FF0000]" />

            <h2 className="text-xl font-black">
              Create a new batch
            </h2>
          </div>

          <label className="mt-5 block max-w-xs text-sm font-bold">
            Number of tickets

            <input
              className="mt-2 w-full rounded-xl border border-[#ddd] p-3"
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) =>
                setCount(Number(e.target.value))
              }
            />
          </label>

          <button
            disabled={busy || count < 1 || count > 100}
            onClick={generate}
            className="mt-5 rounded-full bg-[#FF0000] px-6 py-3.5 text-sm font-bold text-white disabled:bg-[#888]"
          >
            {busy
              ? "Generating..."
              : "Generate serials"}
          </button>

          {error && (
            <p
              role="alert"
              className="mt-4 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {tickets.length > 0 && (
            <>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                <p className="font-bold">
                  {tickets.length} new physical tickets
                </p>

                <button
                  onClick={downloadCSV}
                  className="inline-flex items-center gap-2 rounded-full border border-[#ccc] px-5 py-3 text-sm font-bold"
                >
                  <Download size={16} />
                  Download confidential CSV
                </button>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-[#eee]">
                <table className="w-full min-w-[510px] text-left text-sm">
                  <thead className="bg-[#111] text-white">
                    <tr>
                      <th className="p-4">
                        Serial
                      </th>

                      <th className="p-4">
                        Private validation code
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {tickets.map((ticket) => (
                      <tr
                        key={ticket.serial}
                        className="border-t border-[#eee]"
                      >
                        <td className="p-4 font-black text-[#FF0000]">
                          {ticket.serial}
                        </td>

                        <td className="p-4 font-mono tracking-wide">
                          {ticket.validation_code}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-4 flex items-start gap-2 text-sm font-medium text-amber-800">
                <Printer
                  size={18}
                  className="shrink-0"
                />

                Download and securely print the
                codes now. Refreshing this page
                will not recover them.
              </p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
