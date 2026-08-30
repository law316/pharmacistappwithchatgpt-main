import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { SafetyNote } from "@/components/safety-note";
import { drugs } from "@/lib/mock-data";
import { Pill, Search } from "lucide-react";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/drugs")({
  head: () => ({ meta: [{ title: "Drug Lookup — Pharmacist Assistant" }] }),
  component: DrugLookup,
});

function DrugLookup() {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(drugs[0].id);
  const list = useMemo(() => drugs.filter((d) => d.generic.toLowerCase().includes(q.toLowerCase()) || d.brands.some((b) => b.toLowerCase().includes(q.toLowerCase()))), [q]);
  const drug = drugs.find((d) => d.id === active) ?? drugs[0];

  return (
    <AppShell>
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Drug Lookup</h1>
        <SafetyNote>Reference support only — not final clinical instruction. Verify with official product information.</SafetyNote>
        <div className="grid md:grid-cols-[280px_1fr] gap-4">
          <div className="rounded-xl bg-card border border-border p-3 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search drug…" className="w-full pl-9 pr-3 py-2 rounded-md bg-secondary text-sm outline-none" />
            </div>
            <ul className="space-y-1">
              {list.map((d) => (
                <li key={d.id}>
                  <button onClick={() => setActive(d.id)} className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-2 ${active === d.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}>
                    <Pill className="w-4 h-4" /> {d.generic}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-card border border-border p-5 space-y-4 text-sm">
            <div>
              <h2 className="text-xl font-semibold">{drug.generic}</h2>
              <div className="text-xs text-muted-foreground">{drug.drugClass}</div>
              <div className="mt-1 text-xs">Brands: {drug.brands.join(", ")}</div>
            </div>
            <Block title="Common uses" items={drug.uses} />
            <Block title="Contraindications" items={drug.contraindications} warn />
            <Block title="Side effects" items={drug.sideEffects} />
            <Block title="Counseling points" items={drug.counseling} />
            <Block title="Interaction reminders" items={drug.interactions} warn />
            <div><div className="text-xs uppercase text-muted-foreground mb-1">Storage</div>{drug.storage}</div>
            <div><div className="text-xs uppercase text-muted-foreground mb-1">Reference sources</div>{drug.sources.join(" · ")}</div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Block({ title, items, warn }: { title: string; items: string[]; warn?: boolean }) {
  return (
    <div>
      <div className={`text-xs uppercase mb-1 ${warn ? "text-warning" : "text-muted-foreground"}`}>{title}</div>
      <ul className="list-disc pl-5 space-y-0.5">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </div>
  );
}
