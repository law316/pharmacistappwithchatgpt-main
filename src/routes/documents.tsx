import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { SafetyNote } from "@/components/safety-note";
import { documentService } from "@/lib/services";
import type { ApiDocSummary } from "@/lib/services";
import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/documents")({
  head: () => ({ meta: [{ title: "Knowledge Base — Pharmacist Assistant" }] }),
  component: Docs,
});

function Docs() {
  const { authed, loading: al } = useAuth();
  const navigate = useNavigate();
  const [list, setList] = useState<ApiDocSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (!al && !authed) navigate({ to: "/login" }); }, [al, authed, navigate]);
  useEffect(() => {
    documentService.listSummaries()
      .then((d) => setList(Array.isArray(d) ? d : []))
      .catch((e) => setError(e?.message || "Failed to load documents"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Knowledge Base</h1>
        <SafetyNote variant="warn">Only verified and legally usable reference materials are indexed. The AI answers depend on the quality of the knowledge base.</SafetyNote>
        <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
          Knowledge base documents are uploaded by administrators. Document upload is restricted.
        </div>

        {loading && <div className="text-sm text-muted-foreground">Loading documents…</div>}
        {error && <div className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-md p-3">{error}</div>}

        <div className="rounded-xl bg-card border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-muted-foreground text-xs">
              <tr>
                <th className="text-left p-3">Title</th>
                <th className="text-left p-3">Category</th>
                <th className="text-left p-3">Type</th>
                <th className="text-left p-3">Chunks</th>
                <th className="text-left p-3">Uploaded</th>
                <th className="text-left p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((d, i) => (
                <tr key={`${d.documentName}-${i}`} className="border-t border-border">
                  <td className="p-3 font-medium flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> {d.sourceTitle || d.documentName}</td>
                  <td className="p-3">{d.category || "—"}</td>
                  <td className="p-3">{d.documentType || "—"}</td>
                  <td className="p-3">{d.chunksCount ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">{d.uploadedAt || "—"}</td>
                  <td className="p-3"><span className="text-xs px-2 py-0.5 rounded-full bg-success/15 text-success">{d.status || "Indexed"}</span></td>
                </tr>
              ))}
              {!loading && list.length === 0 && (
                <tr><td colSpan={6} className="p-6 text-center text-sm text-muted-foreground">No documents in the knowledge base yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
