"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, LoaderCircle } from "lucide-react";

type Memorial = {
  id: string; loved_one_name: string; relationship: string | null;
  message: string | null; review_status: string; created_at: string;
  image_url: string | null;
};
export default function AdminMemorialsPage() {
  const [items, setItems] = useState<Memorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/memorials", { cache: "no-store" })
      .then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error || "Unable to load memorials"); setItems(data.memorials || []); })
      .catch(e => setError(e instanceof Error ? e.message : "Unable to load memorials"))
      .finally(() => setLoading(false));
  }, []);
  return <main className="min-h-screen bg-[#fafafa] px-4 py-10 text-[#111] sm:px-8">
    <div className="mx-auto max-w-5xl">
      <Link href="/admin" className="text-sm font-bold text-[#FF0000]">Back to Admin Portal</Link>
      <div className="mt-6 flex items-center gap-3"><Heart className="text-[#FF0000]" /><h1 className="text-3xl font-black">Memorial submissions</h1></div>
      <p className="mt-3 text-sm text-[#666]">Private guest submissions for the Bigger&apos;s Yard organising team.</p>
      {loading ? <p className="mt-10 flex items-center gap-2"><LoaderCircle className="animate-spin" /> Loading memorials...</p> : error ?
        <p role="alert" className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">{error}</p> :
        items.length === 0 ? <p className="mt-8">No memorial submissions yet.</p> :
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(item =>
          <article key={item.id} className="overflow-hidden rounded-2xl border border-[#e9e9e9] bg-white shadow-sm">
            {item.image_url ? <img src={item.image_url} alt={`Memorial photograph for ${item.loved_one_name}`} className="h-56 w-full object-cover" /> : <div className="h-56 bg-[#eee]" />}
            <div className="p-5"><p className="text-lg font-black">{item.loved_one_name}</p>
              {item.relationship && <p className="mt-1 text-sm text-[#666]">{item.relationship}</p>}
              {item.message && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#555]">{item.message}</p>}
              <p className="mt-4 text-xs text-[#888]">Received {new Date(item.created_at).toLocaleDateString()}</p>
              <p className="mt-1 text-xs font-bold text-[#FF0000]">{item.review_status}</p>
            </div>
          </article>
        )}</div>}
    </div>
  </main>;
}
