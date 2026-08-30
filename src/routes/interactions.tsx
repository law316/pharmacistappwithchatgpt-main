import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { SafetyNote } from "@/components/safety-note";
import { interactionService } from "@/lib/services";
import type { ApiInteractionResult } from "@/lib/services";
import { useAuth } from "@/lib/auth-context";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/interactions")({
  head: () => ({ meta: [{ title: "Interaction Reminder — Pharmacist Assistant" }] }),
  component: Interactions,
});

function Interactions() {
  const { user } = useAuth();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<ApiInteractionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!a || !b || !user) return;
    setLoading(true); setError(null);
    try {
      const r = await interactionService.check({ userId: user.userId, drugA: a, drugB: b, notes });
      setResult(r);
    } catch (err: any) { setError(err?.message || "Check failed"); }
    finally { setLoading(false); }
  };

  const levelStyle = (l?: string) =>
    l === "Major" ? "bg-destructive/15 text-destructive" :
    l === "Moderate" ? "bg-warning/20 text-warning" :
    l === "Minor" ? "bg-success/15 text-success" :
    "bg-secondary text-muted-foreground";

  return (
    <AppShell>
      <div className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-semibold flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-primary" /> Interaction Reminder</h1>
        <SafetyNote>Verify with an official interaction database before clinical action. This tool is reference support only.</SafetyNote>

        <form onSubmit={submit} className="rounded-xl bg-card border border-border p-5 grid md:grid-cols-2 gap-3 text-sm">
          <label className="block"><span className="font-medium">Drug A</span><input value={a} onChange={(e) => setA(e.target.value)} placeholder="e.g. Warfarin" className="mt-1 w-full px-3 py-2 rounded-md bg-secondary outline-none" /></label>
          <label className="block"><span className="font-medium">Drug B</span><input value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. Ciprofloxacin" className="mt-1 w-full px-3 py-2 rounded-md bg-secondary outline-none" /></label>
          <label className="block md:col-span-2"><span className="font-medium">Patient notes (optional)</span><textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="mt-1 w-full px-3 py-2 rounded-md bg-secondary outline-none" /></label>
          <button disabled={loading} className="md:col-span-2 px-4 py-2 rounded-md bg-primary text-primary-foreground disabled:opacity-60">{loading ? "Checking…" : "Check interaction"}</button>
          {error && <div className="md:col-span-2 text-xs text-destructive">{error}</div>}
        </form>

        {result && (
          <div className="rounded-xl bg-card border border-border p-5 space-y-3 text-sm">
            <div className="flex items-center gap-2"><span className={`text-xs px-2 py-1 rounded-full font-medium ${levelStyle(result.level)}`}>{result.level} interaction</span></div>
            <div><div className="text-xs uppercase text-muted-foreground mb-1">What to check</div>{result.advice}</div>
            {result.counseling?.length > 0 && (
              <div><div className="text-xs uppercase text-muted-foreground mb-1">Counseling reminder</div><ul className="list-disc pl-5">{result.counseling.map((c, i) => <li key={i}>{c}</li>)}</ul></div>
            )}
            {result.sources?.length > 0 && (
              <div className="text-xs text-muted-foreground">Sources: {result.sources.map((s: any) => typeof s === "string" ? s : s.title || s.documentName || "Reference").join(" · ")}</div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
