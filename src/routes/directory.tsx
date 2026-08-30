import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { directoryService, avatarFor } from "@/lib/services";
import type { ApiUser } from "@/lib/services";
import { Search, ShieldCheck, MapPin, MessageSquare, UserPlus, Heart, HelpCircle, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useStartConversation } from "@/lib/use-start-conversation";

export const Route = createFileRoute("/directory")({
  head: () => ({ meta: [{ title: "Pharmacist Directory — Pharmacist Assistant" }] }),
  component: Directory,
});

function Directory() {
  const { isStudent } = useAuth();
  const { start: startChat, starting, error: chatError } = useStartConversation();
  const [list, setList] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("All");
  const [city, setCity] = useState("");

  useEffect(() => {
    setLoading(true);
    directoryService.getPharmacists()
      .then((users) => setList(Array.isArray(users) ? users : []))
      .catch((e) => setError(e?.message || "Failed to load directory"))
      .finally(() => setLoading(false));
  }, []);

  const countries = useMemo(() => ["All", ...Array.from(new Set(list.map((u) => u.country).filter(Boolean) as string[]))], [list]);

  const filtered = useMemo(() => list.filter((p) => {
    const status = String((p as any).verificationStatus ?? "").toUpperCase();
    const approved = p.verified === true && (!status || status === "APPROVED");
    if (!approved) return false;
    const hay = `${p.fullName} ${p.professionalTitle ?? ""} ${p.organization ?? ""} ${p.role ?? ""}`.toLowerCase();
    if (q && !hay.includes(q.toLowerCase())) return false;
    if (country !== "All" && p.country !== country) return false;
    if (city && !(p.city ?? "").toLowerCase().includes(city.toLowerCase())) return false;
    return true;
  }), [list, q, country, city]);

  return (
    <AppShell>
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Pharmacist Directory</h1>
        <div className="rounded-xl bg-card border border-border p-4 grid md:grid-cols-4 gap-2 text-sm">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, title, organization…" className="w-full pl-9 pr-3 py-2 rounded-md bg-secondary outline-none" />
          </div>
          <select value={country} onChange={(e) => setCountry(e.target.value)} className="px-3 py-2 rounded-md bg-secondary">
            {countries.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="px-3 py-2 rounded-md bg-secondary outline-none" />
        </div>

        {(error || chatError) && <div className="text-xs text-destructive">{error || chatError}</div>}
        {loading && <div className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading pharmacists…</div>}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const avatar = avatarFor(p.fullName, p.avatarUrl);
            const specs = (p.specializations ?? "").split(",").map((s) => s.trim()).filter(Boolean);
            return (
              <div key={p.id} className="rounded-xl bg-card border border-border p-4">
                <div className="flex gap-3">
                  <img src={avatar} alt="" className="w-14 h-14 rounded-full" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium flex items-center gap-1 truncate">{p.fullName} {p.verified && <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />}</div>
                    <div className="text-xs text-muted-foreground truncate">{p.professionalTitle || p.role}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> {p.city || "—"}{p.country ? `, ${p.country}` : ""}</div>
                  </div>
                </div>
                {p.organization && <div className="text-xs text-muted-foreground mt-2 truncate">{p.organization}</div>}
                {specs.length > 0 && <div className="flex flex-wrap gap-1 mt-2">{specs.slice(0, 3).map((s) => <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-primary-soft text-primary">{s}</span>)}</div>}
                <div className="mt-3 flex gap-1.5 flex-wrap">
                  {isStudent ? (
                    <>
                      <button className="flex-1 text-xs px-2 py-1.5 rounded-md bg-primary text-primary-foreground flex items-center justify-center gap-1"><Heart className="w-3.5 h-3.5" /> Follow</button>
                      <button disabled={starting} onClick={() => startChat(p.id)} className="flex-1 text-xs px-2 py-1.5 rounded-md bg-secondary flex items-center justify-center gap-1 disabled:opacity-60"><HelpCircle className="w-3.5 h-3.5" /> Ask</button>
                      <Link to="/u/$id" params={{ id: String(p.id) }} className="flex-1 text-xs px-2 py-1.5 rounded-md bg-secondary text-center">View</Link>
                    </>
                  ) : (
                    <>
                      <button disabled={starting} onClick={() => startChat(p.id)} className="flex-1 text-xs px-2 py-1.5 rounded-md bg-primary text-primary-foreground flex items-center justify-center gap-1 disabled:opacity-60"><UserPlus className="w-3.5 h-3.5" /> Connect</button>
                      <button disabled={starting} onClick={() => startChat(p.id)} className="flex-1 text-xs px-2 py-1.5 rounded-md bg-secondary flex items-center justify-center gap-1 disabled:opacity-60"><MessageSquare className="w-3.5 h-3.5" /> Message</button>
                      <Link to="/u/$id" params={{ id: String(p.id) }} className="flex-1 text-xs px-2 py-1.5 rounded-md bg-secondary text-center">View</Link>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {!loading && filtered.length === 0 && <div className="col-span-full text-sm text-muted-foreground text-center py-8">No pharmacists match your filters.</div>}
        </div>
      </div>
    </AppShell>
  );
}
