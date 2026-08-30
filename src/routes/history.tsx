import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { ConfidenceBadge } from "./ai";
import { aiAssistantService } from "@/lib/services";
import type { ApiHistoryItem } from "@/lib/services";
import { useAuth } from "@/lib/auth-context";
import { Search, Trash2, ExternalLink, Bookmark, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [{ title: "Search History — Pharmacist Assistant" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const { user, authed, loading: al } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<ApiHistoryItem[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (!al && !authed) navigate({ to: "/login" }); }, [al, authed, navigate]);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await aiAssistantService.getHistory(user.userId);
      setItems(Array.isArray(list) ? list : []);
    } catch (e: any) { setError(e?.message || "Failed to load history"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user?.userId]);

  const categories = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))], [items]);
  const filtered = useMemo(() => items.filter((h) =>
    (cat === "All" || h.category === cat) && h.question.toLowerCase().includes(q.toLowerCase())
  ), [items, q, cat]);

  const remove = async (id: number) => {
    try { await aiAssistantService.deleteHistory(id); setItems((x) => x.filter((i) => i.id !== id)); }
    catch (e: any) { setError(e?.message || "Delete failed"); }
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Reference History</h1>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by keyword…" className="w-full pl-9 pr-3 py-2 rounded-md bg-card border border-border outline-none text-sm" />
          </div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="px-3 py-2 rounded-md bg-card border border-border text-sm">
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {error && <div className="text-xs text-destructive">{error}</div>}
        <div className="rounded-xl bg-card border border-border divide-y divide-border">
          {loading && <div className="p-6 text-sm text-muted-foreground text-center flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>}
          {!loading && filtered.map((h) => (
            <div key={h.id} className="p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[240px]">
                <div className="font-medium">{h.question}</div>
                <div className="text-xs text-muted-foreground mt-1">{h.category}{h.sourcesCount != null ? ` · ${h.sourcesCount} sources` : ""} · {h.createdAt}</div>
              </div>
              {h.confidence && <ConfidenceBadge level={h.confidence} />}
              {h.saved && <span className="text-xs px-2 py-0.5 rounded-full bg-primary-soft text-primary flex items-center gap-1"><Bookmark className="w-3 h-3" /> Saved</span>}
              <Link to="/history/$id" params={{ id: String(h.id) }} className="text-xs px-3 py-1.5 rounded-md bg-secondary hover:bg-accent flex items-center gap-1"><ExternalLink className="w-3.5 h-3.5" /> Open</Link>
              <button onClick={() => remove(h.id)} className="text-xs px-3 py-1.5 rounded-md text-destructive hover:bg-destructive/10 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
            </div>
          ))}
          {!loading && filtered.length === 0 && <div className="p-6 text-sm text-muted-foreground text-center">No history items match your filters.</div>}
        </div>
      </div>
    </AppShell>
  );
}
