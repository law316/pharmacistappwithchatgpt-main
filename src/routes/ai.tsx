import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { SafetyNote } from "@/components/safety-note";
import { Sparkles, Send, Copy, Bookmark, FileDown, Share2, BookOpen, ShieldAlert, FileText, GraduationCap, Stethoscope, Plus, MessageSquare, Search, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { aiAssistantService, aiStudentService, referencesToSources } from "@/lib/services";
import type { ApiSourceRef, StudentAIAnswer, ApiHistoryItem } from "@/lib/services";
import { useAuth } from "@/lib/auth-context";
import { STUDENT_PROMPTS } from "@/lib/mock-data";

export const Route = createFileRoute("/ai")({
  head: () => ({ meta: [{ title: "Reference Assistant — Pharmacist Assistant" }] }),
  component: AskAI,
});

interface PharmAnswer { answer: string; references: ApiSourceRef[] }
interface PharmTurn { id: string; mode: "pharmacist"; q: string; a?: PharmAnswer; loading?: boolean; error?: string }
interface StudentTurn { id: string; mode: "student"; q: string; a?: StudentAIAnswer; loading?: boolean }
type Turn = PharmTurn | StudentTurn;

const PHARM_SUGGESTIONS = [
  "What are the main counseling points for metformin?",
  "Can ciprofloxacin interact with antacids?",
  "Summarize contraindications for ibuprofen.",
  "What should I check before dispensing warfarin?",
];

const ACTIVE_KEY = "activeReferenceConversationId";
const msgsKey = (userId: number, convId: number | string) => `referenceChatMessages_user_${userId}_conversation_${convId}`;

function AskAI() {
  const { isStudent, user, authed, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [history, setHistory] = useState<ApiHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [filter, setFilter] = useState("");

  useEffect(() => { if (!authLoading && !authed) navigate({ to: "/login" }); }, [authLoading, authed, navigate]);

  // Restore active conversation on mount
  useEffect(() => {
    if (!user || isStudent) return;
    try {
      const stored = localStorage.getItem(ACTIVE_KEY);
      if (stored) {
        const cid = Number(stored);
        if (!Number.isNaN(cid) && cid > 0) {
          setConversationId(cid);
          const raw = localStorage.getItem(msgsKey(user.userId, cid));
          if (raw) {
            try { setTurns(JSON.parse(raw)); } catch {}
          }
        }
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.userId, isStudent]);

  // Load history list for the side panel
  const loadHistory = async () => {
    if (!user || isStudent) return;
    setLoadingHistory(true);
    try {
      const list = await aiAssistantService.getHistory(user.userId);
      setHistory(Array.isArray(list) ? list : []);
    } catch {} finally { setLoadingHistory(false); }
  };
  useEffect(() => { loadHistory(); /* eslint-disable-next-line */ }, [user?.userId, isStudent]);

  // Persist visible turns whenever they change
  useEffect(() => {
    if (!user || isStudent || conversationId == null) return;
    try { localStorage.setItem(msgsKey(user.userId, conversationId), JSON.stringify(turns)); } catch {}
  }, [turns, conversationId, user?.userId, isStudent]);

  const newChat = () => {
    setTurns([]);
    setConversationId(null);
    setInput("");
    try { localStorage.removeItem(ACTIVE_KEY); } catch {}
  };

  const openConversation = async (cid: number) => {
    if (!user) return;
    setConversationId(cid);
    try { localStorage.setItem(ACTIVE_KEY, String(cid)); } catch {}
    // Prefer cached visible messages
    const raw = localStorage.getItem(msgsKey(user.userId, cid));
    if (raw) {
      try { setTurns(JSON.parse(raw)); return; } catch {}
    }
    // Rebuild from history items with same conversationId where possible
    const related = history.filter((h: any) => h.conversationId === cid || h.conversation_id === cid);
    if (related.length === 0) { setTurns([]); return; }
    const rebuilt: Turn[] = [];
    for (const h of related) {
      try {
        const detail = await aiAssistantService.getHistoryDetail(h.id);
        const ansText = detail.answer?.fullAnswer || detail.answer?.summary || "";
        rebuilt.push({
          id: `h${h.id}`,
          mode: "pharmacist",
          q: h.question,
          a: { answer: ansText, references: [] },
        } as PharmTurn);
      } catch {}
    }
    setTurns(rebuilt);
  };

  const ask = async (q: string) => {
    if (!q.trim() || !user) return;
    const id = `t${Date.now()}`;
    setInput("");
    if (isStudent) {
      setTurns((t) => [...t, { id, mode: "student", q, loading: true }]);
      const { answer } = await aiStudentService.ask(q);
      setTurns((t) => t.map((x) => x.id === id ? { ...x, mode: "student", a: answer, loading: false } as StudentTurn : x));
    } else {
      setTurns((t) => [...t, { id, mode: "pharmacist", q, loading: true }]);
      try {
        const res = await aiAssistantService.chat(user.userId, q, conversationId);
        if (res.conversationId) {
          setConversationId(res.conversationId);
          try { localStorage.setItem(ACTIVE_KEY, String(res.conversationId)); } catch {}
        }
        setTurns((t) => t.map((x) => x.id === id ? { ...x, mode: "pharmacist", a: { answer: res.answer, references: res.references || [] }, loading: false } as PharmTurn : x));
        loadHistory();
      } catch (err: any) {
        setTurns((t) => t.map((x) => x.id === id ? { ...x, mode: "pharmacist", loading: false, error: err?.message || "AI request failed" } as PharmTurn : x));
      }
    }
  };

  const suggestions = isStudent ? STUDENT_PROMPTS : PHARM_SUGGESTIONS;
  const ModeIcon = isStudent ? GraduationCap : Stethoscope;

  // Group history into conversations (one entry per conversationId)
  const conversations = useMemo(() => {
    const map = new Map<string, { cid: number | null; title: string; createdAt: string }>();
    for (const h of history) {
      const cid = (h as any).conversationId ?? (h as any).conversation_id ?? null;
      const key = cid != null ? `c${cid}` : `h${h.id}`;
      if (!map.has(key)) {
        map.set(key, { cid, title: h.question, createdAt: h.createdAt });
      }
    }
    let arr = Array.from(map.values());
    if (filter.trim()) {
      const f = filter.toLowerCase();
      arr = arr.filter((c) => c.title.toLowerCase().includes(f));
    }
    return arr;
  }, [history, filter]);

  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
        {!isStudent && (
          <aside className="rounded-xl bg-card border border-border p-3 h-fit lg:sticky lg:top-20 flex flex-col gap-3">
            <button onClick={newChat} className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm">
              <Plus className="w-4 h-4" /> New Chat
            </button>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search chats…" className="w-full pl-8 pr-2 py-1.5 rounded-md bg-secondary text-xs outline-none" />
            </div>
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground px-1">Recent</div>
            <ul className="space-y-1 max-h-[60vh] overflow-y-auto">
              {loadingHistory && <li className="text-xs text-muted-foreground flex items-center gap-2 px-2"><Loader2 className="w-3 h-3 animate-spin" /> Loading…</li>}
              {!loadingHistory && conversations.length === 0 && <li className="text-xs text-muted-foreground px-2">No previous chats.</li>}
              {conversations.map((c, i) => {
                const active = c.cid != null && c.cid === conversationId;
                return (
                  <li key={i}>
                    <button
                      onClick={() => c.cid != null ? openConversation(c.cid) : null}
                      disabled={c.cid == null}
                      className={`w-full text-left px-2 py-1.5 rounded-md text-xs flex items-start gap-2 ${active ? "bg-primary-soft text-primary" : "hover:bg-secondary"} ${c.cid == null ? "opacity-60 cursor-not-allowed" : ""}`}
                      title={c.title}
                    >
                      <MessageSquare className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span className="line-clamp-2">{c.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}

        <div className="max-w-4xl w-full space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Sparkles className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-semibold">{isStudent ? "Learning Assistant" : "Professional Reference Assistant"}</h1>
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-primary-soft text-primary inline-flex items-center gap-1">
              <ModeIcon className="w-3 h-3" /> {isStudent ? "Student mode" : "Pharmacist mode"}
            </span>
            {!isStudent && conversationId != null && (
              <span className="ml-auto text-xs text-muted-foreground">Conversation #{conversationId}</span>
            )}
          </div>
          <SafetyNote variant={isStudent ? "warn" : "info"}>
            {isStudent
              ? "Reference support only. Use this for learning and exam preparation. Do not use for patient-specific clinical decisions."
              : "Reference support only. Confirm with official product information, local formulary, and patient-specific assessment before acting."}
          </SafetyNote>

          {turns.length === 0 && (
            <div className="rounded-xl bg-card border border-border p-5">
              <h2 className="font-medium text-foreground">{isStudent ? "Try a learning question" : "Try a question"}</h2>
              <div className="mt-3 grid sm:grid-cols-2 gap-2">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => ask(s)} className="text-left text-sm rounded-md border border-border bg-secondary/50 hover:bg-secondary p-3">{s}</button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-6">
            {turns.map((t) => (
              <div key={t.id} className="space-y-3">
                <div className="rounded-xl bg-primary-soft border border-primary/20 p-4 text-sm">
                  <div className="text-xs text-primary font-medium mb-1">Your question {user?.name ? `· ${user.name}` : ""}</div>
                  {t.q}
                </div>
                {t.loading && <div className="text-sm text-muted-foreground">Searching indexed references…</div>}
                {t.mode === "pharmacist" && t.error && <div className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-md p-3">{t.error}</div>}
                {t.mode === "pharmacist" && t.a && <PharmacistAnswer a={t.a} />}
                {t.mode === "student" && t.a && <StudentAnswerView a={t.a} />}
              </div>
            ))}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="sticky bottom-4 mt-6">
            <div className="rounded-xl bg-card border border-border shadow-sm p-2 flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={2}
                placeholder={isStudent ? "Ask a learning question…" : conversationId ? "Continue the conversation…" : "Ask a drug-information question…"}
                className="flex-1 resize-none p-2 outline-none bg-transparent text-sm"
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input); } }}
              />
              <button type="submit" className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90 flex items-center gap-1 text-sm">
                <Send className="w-4 h-4" /> Send
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}

function PharmacistAnswer({ a }: { a: PharmAnswer }) {
  const sources = referencesToSources(a.references);
  return (
    <div className="rounded-xl bg-card border border-border p-5 space-y-5 text-sm">
      <div>
        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Answer</div>
        <p className="text-foreground whitespace-pre-wrap">{a.answer}</p>
      </div>
      <Sources sources={sources} />
      <div className="rounded-md bg-secondary/60 border border-border p-3 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Verification notice — </span>
        Reference support only. Confirm with official product information, local formulary, and professional judgement before acting.
      </div>
      <div className="flex flex-wrap gap-2">
        <ActionBtn icon={Copy} onClick={() => navigator.clipboard.writeText(a.answer)}>Copy answer</ActionBtn>
        <Link to="/history" className="text-xs px-3 py-1.5 rounded-md border bg-card border-border hover:bg-secondary inline-flex items-center gap-1.5">
          <Bookmark className="w-3.5 h-3.5" /> Save from History
        </Link>
        <ActionBtn icon={FileDown}>Export PDF</ActionBtn>
        <ActionBtn icon={Share2}>Share</ActionBtn>
      </div>
    </div>
  );
}

function StudentAnswerView({ a }: { a: StudentAIAnswer }) {
  return (
    <div className="rounded-xl bg-card border border-border p-5 space-y-5 text-sm">
      <Section title="Simple explanation" icon={BookOpen}><p>{a.explanation}</p></Section>
      <Section title="Key study points" icon={GraduationCap}>
        <ul className="list-disc pl-5 space-y-1">{a.studyPoints.map((p, i) => <li key={i}>{p}</li>)}</ul>
      </Section>
      <Section title="Example" icon={BookOpen}><p className="rounded-md bg-secondary/60 p-3">{a.example}</p></Section>
      <Section title="Safety / Clinical reminder" icon={ShieldAlert}><p className="text-muted-foreground">{a.safetyReminder}</p></Section>
      <Section title="Suggested further reading" icon={FileText}>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">{a.furtherReading.map((r, i) => <li key={i}>{r}</li>)}</ul>
      </Section>
      <Sources sources={referencesToSources([])} />
    </div>
  );
}

function Sources({ sources }: { sources: Array<{ title: string; type?: string; uploaded?: string; page?: string; confidence?: "High" | "Medium" | "Low" }> }) {
  return (
    <Section title="Cited sources" icon={FileText}>
      <div className="grid sm:grid-cols-2 gap-2">
        {sources.length === 0 && <div className="text-muted-foreground">No strong reference matched.</div>}
        {sources.map((s, i) => (
          <div key={i} className="rounded-md border border-border bg-secondary/40 p-3">
            <div className="font-medium text-foreground">{s.title}</div>
            <div className="text-xs text-muted-foreground">{s.type}{s.page ? ` · ${s.page}` : ""}</div>
            {s.confidence && (<div className="mt-1 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{s.uploaded ? `Uploaded ${s.uploaded}` : ""}</span>
              <ConfidenceBadge level={s.confidence} />
            </div>)}
          </div>
        ))}
      </div>
    </Section>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground mb-2">
        <Icon className="w-3.5 h-3.5" /> {title}
      </div>
      {children}
    </div>
  );
}

export function ConfidenceBadge({ level }: { level: "High" | "Medium" | "Low" }) {
  const map = { High: "bg-success/15 text-success", Medium: "bg-warning/20 text-warning", Low: "bg-destructive/15 text-destructive" } as const;
  return <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${map[level]}`}>{level}</span>;
}

function ActionBtn({ icon: Icon, children, onClick }: { icon: any; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="text-xs px-3 py-1.5 rounded-md border bg-card border-border hover:bg-secondary flex items-center gap-1.5">
      <Icon className="w-3.5 h-3.5" /> {children}
    </button>
  );
}
