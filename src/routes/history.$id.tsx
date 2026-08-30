import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { ConfidenceBadge } from "./ai";
import { aiAssistantService, savedAnswerService } from "@/lib/services";
import type { ApiHistoryItem } from "@/lib/services";
import { ArrowLeft, Bookmark, Loader2, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/history/$id")({
  head: () => ({ meta: [{ title: "Search Detail — Pharmacist Assistant" }] }),
  component: HistoryDetail,
});

function HistoryDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [h, setH] = useState<ApiHistoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    aiAssistantService.getHistoryDetail(id)
      .then(setH)
      .catch((e) => setError(e?.message || "Failed to load"))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleSave = async () => {
    if (!h) return;
    setSaving(true);
    try {
      if (h.saved) { await savedAnswerService.unsave(h.id); setH({ ...h, saved: false }); }
      else { await savedAnswerService.save(h.id); setH({ ...h, saved: true }); }
    } catch (e: any) { setError(e?.message || "Failed"); }
    finally { setSaving(false); }
  };

  if (loading) return <AppShell><div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div></AppShell>;
  if (!h) return <AppShell><div className="text-sm">Not found. <Link to="/history" className="text-primary">Back</Link></div></AppShell>;
  const a = h.answer;
  return (
    <AppShell>
      <div className="max-w-3xl space-y-4">
        <Link to="/history" className="text-sm text-primary inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Back to history</Link>
        <h1 className="text-2xl font-semibold">{h.question}</h1>
        <div className="text-xs text-muted-foreground flex flex-wrap gap-3 items-center">
          <span>{h.category}</span><span>{h.createdAt}</span>
          {h.confidence && <ConfidenceBadge level={h.confidence} />}
          {(h as any).conversationId != null && (
            <button
              onClick={() => {
                try { localStorage.setItem("activeReferenceConversationId", String((h as any).conversationId)); } catch {}
                navigate({ to: "/ai" });
              }}
              className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:opacity-90 flex items-center gap-1"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Continue this chat
            </button>
          )}
          <button onClick={toggleSave} disabled={saving} className="ml-auto text-xs px-3 py-1.5 rounded-md bg-secondary hover:bg-accent flex items-center gap-1 disabled:opacity-60">
            <Bookmark className={`w-3.5 h-3.5 ${h.saved ? "fill-primary text-primary" : ""}`} /> {h.saved ? "Saved" : "Save"}
          </button>
        </div>
        {error && <div className="text-xs text-destructive">{error}</div>}
        <div className="rounded-xl bg-card border border-border p-5 space-y-4 text-sm">
          {a?.summary && <div><div className="text-xs uppercase text-muted-foreground mb-1">Summary</div><p className="whitespace-pre-wrap">{a.summary}</p></div>}
          {a?.fullAnswer && <div><div className="text-xs uppercase text-muted-foreground mb-1">Answer</div><p className="whitespace-pre-wrap">{a.fullAnswer}</p></div>}
          {a?.notes && a.notes.length > 0 && <div><div className="text-xs uppercase text-muted-foreground mb-1">Notes</div><ul className="list-disc pl-5 space-y-1">{a.notes.map((n, i) => <li key={i}>{n}</li>)}</ul></div>}
          {a?.flags && a.flags.length > 0 && <div><div className="text-xs uppercase text-muted-foreground mb-1">Safety flags</div><ul className="list-disc pl-5 space-y-1">{a.flags.map((n, i) => <li key={i}>{n}</li>)}</ul></div>}
          {a?.sources && a.sources.length > 0 && (
            <div><div className="text-xs uppercase text-muted-foreground mb-1">Sources</div>
              <div className="grid sm:grid-cols-2 gap-2">
                {a.sources.map((s, i) => (
                  <div key={i} className="rounded-md border border-border bg-secondary/40 p-3">
                    <div className="font-medium">{s.title}</div>
                    <div className="text-xs text-muted-foreground">{[s.type, s.page, s.uploaded].filter(Boolean).join(" · ")}</div>
                    {s.confidence && <ConfidenceBadge level={s.confidence} />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
