import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { pharmacists } from "@/lib/mock-data";
import { Heart, MapPin, MessageSquare, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/mentors")({
  head: () => ({ meta: [{ title: "Find Mentors — Pharmacist Assistant" }] }),
  component: Mentors,
});

function Mentors() {
  const [q, setQ] = useState("");
  const list = useMemo(() => pharmacists.filter((p) => p.role === "Pharmacist" && (!q || p.name.toLowerCase().includes(q.toLowerCase()) || p.specializations.some((s) => s.toLowerCase().includes(q.toLowerCase())))), [q]);
  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center gap-2"><Heart className="w-5 h-5 text-primary" /><h1 className="text-2xl font-semibold">Find Pharmacist Mentors</h1></div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or area…" className="w-full px-3 py-2 rounded-md bg-card border border-border outline-none text-sm" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((p) => (
            <div key={p.id} className="rounded-xl bg-card border border-border p-4">
              <div className="flex gap-3">
                <img src={p.avatar} alt="" className="w-14 h-14 rounded-full" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium flex items-center gap-1 truncate">{p.name}{p.verified && <ShieldCheck className="w-3.5 h-3.5 text-primary" />}</div>
                  <div className="text-xs text-muted-foreground truncate">{p.title}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> {p.city}, {p.country}</div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground mt-2 line-clamp-2">{p.bio}</div>
              <div className="flex flex-wrap gap-1 mt-2">{p.specializations.slice(0, 3).map((s) => <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-primary-soft text-primary">{s}</span>)}</div>
              <div className="mt-3 flex gap-1.5">
                <Link to="/messages" className="flex-1 text-xs px-2 py-1.5 rounded-md bg-primary text-primary-foreground flex items-center justify-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> Ask Pharmacist</Link>
                <Link to="/u/$id" params={{ id: p.id }} className="flex-1 text-xs px-2 py-1.5 rounded-md bg-secondary text-center">View Profile</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
