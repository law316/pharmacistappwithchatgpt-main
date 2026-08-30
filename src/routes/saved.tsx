import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { ConfidenceBadge } from "./ai";
import { savedAnswerService } from "@/lib/services";
import type { ApiHistoryItem } from "@/lib/services";
import { useAuth } from "@/lib/auth-context";
import { useEffect, useState } from "react";
import { Trash2, FileDown, ExternalLink, Loader2 } from "lucide-react";

export const Route = createFileRoute("/saved")({
  head: () => ({ meta: [{ title: "Saved Answers — Pharmacist Assistant" }] }),
  component: SavedPage,
});

function SavedPage() {
  const { user, authed, loading: al } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<ApiHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (!al && !authed) navigate({ to: "/login" }); }, [al, authed, navigate]);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await savedAnswerService.list(user.userId);
      setItems(Array.isArray(list) ? list : []);
    } catch (e: any) { setError(e?.message || "Failed to load"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user?.userId]);

  const remove = async (id: number) => {
    try { await savedAnswerService.unsave(id); setItems((x) => x.filter((i) => i.id !== id)); }
    catch (e: any) { setError(e?.message || "Failed"); }
  };

  return (
    <AppShell>
      <h1 className="text-2xl font-semibold mb-4">Saved Answers</h1>
      {error && <div className="text-xs text-destructive mb-2">{error}</div>}
      <div className="rounded-xl bg-card border border-border divide-y divide-border">
        {loading && <div className="p-6 text-sm text-muted-foreground text-center flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>}
        {!loading && items.map((h) => (
          <div key={h.id} className="p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[240px]">
              <div className="font-medium">{h.question}</div>
              <div className="text-xs text-muted-foreground mt-1">{h.category}{h.sourcesCount != null ? ` · ${h.sourcesCount} sources` : ""} · {h.createdAt}</div>
            </div>
            {h.confidence && <ConfidenceBadge level={h.confidence} />}
            <Link to="/history/$id" params={{ id: String(h.id) }} className="text-xs px-3 py-1.5 rounded-md bg-secondary flex items-center gap-1"><ExternalLink className="w-3.5 h-3.5" /> Open</Link>
            <button className="text-xs px-3 py-1.5 rounded-md bg-secondary flex items-center gap-1"><FileDown className="w-3.5 h-3.5" /> Export PDF</button>
            <button onClick={() => remove(h.id)} className="text-xs px-3 py-1.5 rounded-md text-destructive hover:bg-destructive/10 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> Remove</button>
          </div>
        ))}
        {!loading && items.length === 0 && <div className="p-6 text-sm text-muted-foreground text-center">No saved answers yet.</div>}
      </div>
    </AppShell>
  );
}
