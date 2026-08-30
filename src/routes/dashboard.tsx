import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { SafetyNote } from "@/components/safety-note";
import {
  Sparkles, History, Bookmark, Newspaper, Users, FileText, Pill,
  AlertTriangle, MessageSquare, ArrowRight, BookOpen, GraduationCap, MessagesSquare, Heart, Briefcase,
} from "lucide-react";
import { pharmacists, students, studentPosts, studentChannels } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth-context";
import {
  postService, aiAssistantService, savedAnswerService,
  documentService, directoryService, avatarFor,
} from "@/lib/services";
import type { ApiPost, ApiHistoryItem, ApiUser } from "@/lib/services";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Pharmacist Assistant" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user, isStudent } = useAuth();
  if (isStudent) return <StudentDashboard name={user?.name ?? "Student"} />;
  return <PharmacistDashboard name={user?.name ?? "Pharmacist"} />;
}

function PharmacistDashboard({ name }: { name: string }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [history, setHistory] = useState<ApiHistoryItem[]>([]);
  const [savedItems, setSavedItems] = useState<ApiHistoryItem[]>([]);
  const [docsCount, setDocsCount] = useState(0);
  const [suggestions, setSuggestions] = useState<ApiUser[]>([]);

  useEffect(() => {
    postService.list().then((p) => setPosts(Array.isArray(p) ? p : [])).catch(() => {});
    documentService.listSummaries().then((d) => setDocsCount(Array.isArray(d) ? d.length : 0)).catch(() => {});
    directoryService.getPharmacists().then((u) => setSuggestions(Array.isArray(u) ? u.slice(0, 4) : [])).catch(() => {});
    if (user) {
      aiAssistantService.getHistory(user.userId).then((h) => setHistory(Array.isArray(h) ? h : [])).catch(() => {});
      savedAnswerService.list(user.userId).then((s) => setSavedItems(Array.isArray(s) ? s : [])).catch(() => {});
    }
  }, [user?.userId]);
  const saved = savedItems.length;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="rounded-2xl gradient-hero p-6 md:p-8 text-primary-foreground">
          <div className="text-sm opacity-90">Welcome back</div>
          <h1 className="text-2xl md:text-3xl font-bold mt-1">{name.split(" ").slice(0, 2).join(" ")} 👋</h1>
          <p className="opacity-90 mt-1 text-sm md:text-base">Reference-supported responses, peer collaboration, and client-service tools — built for modern pharmacy practice.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/ai" className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-card text-foreground font-medium text-sm hover:opacity-95">
              <Sparkles className="w-4 h-4 text-primary" /> Ask Reference Assistant
            </Link>
            <Link to="/feed" className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary-foreground/10 backdrop-blur border border-primary-foreground/20 text-sm">
              View community feed <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Pharmacist-only Service Clients card */}
        <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary-soft to-card p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-foreground">Service Clients</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Manage client requests, scheduled sessions, professional communication, earnings, and withdrawals.</p>
          </div>
          <Link to="/service-clients" className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium whitespace-nowrap">
            Open Service Workspace <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <QA to="/ai" icon={Sparkles} label="Ask Reference Assistant" />
          <QA to="/directory" icon={Users} label="Find Pharmacists" />
          <QA to="/service-clients" icon={Briefcase} label="Service Clients" />
          <QA to="/messages" icon={MessageSquare} label="Open Messages" />
          <QA to="/documents" icon={FileText} label="Knowledge Base" />
          <QA to="/history" icon={History} label="Reference History" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl bg-card border border-border p-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-primary" />
              <h2 className="font-semibold text-foreground">Ask the Professional Reference Assistant</h2>
            </div>
            <Link to="/ai" className="block">
              <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground hover:bg-secondary">
                e.g. "What are the main counseling points for metformin?"
              </div>
            </Link>
            <div className="mt-3">
              <SafetyNote>Reference support only. Verify with official product information and local formulary before clinical action.</SafetyNote>
            </div>
          </div>
          <div className="space-y-3">
            <Stat icon={History} label="Recent searches" value={history.length} to="/history" />
            <Stat icon={Bookmark} label="Saved answers" value={saved} to="/saved" />
            <Stat icon={FileText} label="Knowledge base docs" value={docsCount} to="/documents" />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl bg-card border border-border p-5">
            <SectionTitle title="Recent reference searches" link={{ to: "/history", label: "View all" }} />
            <ul className="divide-y divide-border">
              {history.slice(0, 4).map((h) => (
                <li key={h.id} className="py-3 flex items-start gap-3">
                  <BookOpen className="w-4 h-4 mt-1 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <Link to="/history/$id" params={{ id: String(h.id) }} className="text-sm font-medium hover:underline line-clamp-1">{h.question}</Link>
                    <div className="text-xs text-muted-foreground mt-0.5">{h.category}{h.confidence ? ` · ${h.confidence} confidence` : ""}{h.sourcesCount != null ? ` · ${h.sourcesCount} sources` : ""} · {h.createdAt}</div>
                  </div>
                </li>
              ))}
              {history.length === 0 && <li className="py-3 text-xs text-muted-foreground">No searches yet.</li>}
            </ul>
          </div>
          <div className="rounded-xl bg-card border border-border p-5">
            <SectionTitle title="Community activity" link={{ to: "/feed", label: "Open feed" }} />
            <ul className="space-y-3">
              {posts.slice(0, 3).map((p) => {
                const a = p.author;
                const aname = a?.fullName ?? "User";
                const aavatar = avatarFor(aname, a?.avatarUrl);
                return (
                  <li key={p.id} className="flex gap-3">
                    <img src={aavatar} alt="" className="w-8 h-8 rounded-full" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm"><span className="font-medium">{aname}</span> <span className="text-muted-foreground">· {p.createdAt}</span></div>
                      <div className="text-sm text-muted-foreground line-clamp-2">{p.content}</div>
                    </div>
                  </li>
                );
              })}
              {posts.length === 0 && <li className="text-xs text-muted-foreground">No posts yet.</li>}
            </ul>
          </div>
        </div>

        <div className="rounded-xl bg-card border border-border p-5">
          <SectionTitle title="Suggested pharmacists to connect with" link={{ to: "/directory", label: "Browse all" }} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {suggestions.map((p) => (
              <div key={p.id} className="rounded-lg border border-border p-3 text-center">
                <img src={avatarFor(p.fullName, p.avatarUrl)} alt="" className="w-14 h-14 rounded-full mx-auto" />
                <div className="font-medium text-sm mt-2 truncate">{p.fullName}</div>
                <div className="text-xs text-muted-foreground truncate">{p.professionalTitle || p.role || ""}</div>
                <div className="text-xs text-muted-foreground">{p.city || ""}{p.country ? `, ${p.country}` : ""}</div>
                <Link to="/u/$id" params={{ id: String(p.id) }} className="mt-3 inline-block text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground">View profile</Link>
              </div>
            ))}
          </div>
        </div>

        <SafetyNote>
          Pharmacist Assistant provides reference support only. It does not diagnose, prescribe, or replace professional clinical judgement.
        </SafetyNote>
      </div>
    </AppShell>
  );
}

function StudentDashboard({ name }: { name: string }) {
  const mentors = pharmacists.filter((p) => p.role === "Pharmacist").slice(0, 4);
  const peers = students.slice(0, 4);
  const { user } = useAuth();
  const [savedLearning, setSavedLearning] = useState(0);
  useEffect(() => {
    if (user) savedAnswerService.list(user.userId).then((s) => setSavedLearning(Array.isArray(s) ? s.length : 0)).catch(() => {});
  }, [user?.userId]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="rounded-2xl gradient-hero p-6 md:p-8 text-primary-foreground">
          <div className="flex items-center gap-2 text-sm opacity-90"><GraduationCap className="w-4 h-4" /> Student learning hub</div>
          <h1 className="text-2xl md:text-3xl font-bold mt-1">Hi {name.split(" ")[0]} 📚</h1>
          <p className="opacity-90 mt-1 text-sm md:text-base">Learn, ask, and connect with pharmacists and fellow students.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/ai" className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-card text-foreground font-medium text-sm">
              <Sparkles className="w-4 h-4 text-primary" /> Ask Learning Assistant
            </Link>
            <Link to="/student-chat" className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary-foreground/10 backdrop-blur border border-primary-foreground/20 text-sm">
              Join Student Chat <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <QA to="/ai" icon={Sparkles} label="Ask Learning Assistant" />
          <QA to="/student-chat" icon={MessagesSquare} label="Join Student Chat" />
          <QA to="/mentors" icon={Heart} label="Find Mentors" />
          <QA to="/directory" icon={Users} label="Ask a Pharmacist" />
          <QA to="/feed" icon={Newspaper} label="Create Student Post" />
          <QA to="/saved" icon={Bookmark} label="Saved Learning" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl bg-card border border-border p-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-primary" />
              <h2 className="font-semibold text-foreground">Ask the Learning Assistant</h2>
            </div>
            <Link to="/ai" className="block">
              <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground hover:bg-secondary">
                e.g. "Explain beta-lactam antibiotics" or "Difference between PK and PD?"
              </div>
            </Link>
            <div className="mt-3">
              <SafetyNote>Student discussions are for learning support only. Do not share confidential patient information or treat answers as final clinical guidance.</SafetyNote>
            </div>
          </div>
          <div className="space-y-3">
            <Stat icon={MessagesSquare} label="Student channels" value={studentChannels.length} to="/student-chat" />
            <Stat icon={Bookmark} label="Saved learning" value={savedLearning} to="/saved" />
            <Stat icon={GraduationCap} label="Student peers" value={students.length} to="/student-community" />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl bg-card border border-border p-5">
            <SectionTitle title="Recent learning posts" link={{ to: "/feed", label: "Open feed" }} />
            <ul className="divide-y divide-border">
              {studentPosts.slice(0, 4).map((p) => {
                const author = students.find((s) => s.id === p.authorId);
                return (
                  <li key={p.id} className="py-3 flex gap-3">
                    <img src={author?.avatar ?? ""} alt="" className="w-8 h-8 rounded-full" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm"><span className="font-medium">{author?.name ?? "Student"}</span> <span className="text-muted-foreground">· {p.createdAt}</span> <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-primary-soft text-primary">Student</span></div>
                      <div className="text-sm text-muted-foreground line-clamp-2">{p.content}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="rounded-xl bg-card border border-border p-5">
            <SectionTitle title="Student chat preview" link={{ to: "/student-chat", label: "Open chat" }} />
            <ul className="space-y-2">
              {studentChannels.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <Link to="/student-chat" className="block rounded-md p-2 hover:bg-secondary">
                    <div className="text-sm font-medium">#{c.name}</div>
                    <div className="text-xs text-muted-foreground line-clamp-1">{c.description}</div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl bg-card border border-border p-5">
          <SectionTitle title="Suggested pharmacist mentors" link={{ to: "/mentors", label: "Browse mentors" }} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {mentors.map((p) => (
              <div key={p.id} className="rounded-lg border border-border p-3 text-center">
                <img src={p.avatar} alt="" className="w-14 h-14 rounded-full mx-auto" />
                <div className="font-medium text-sm mt-2 truncate">{p.name}</div>
                <div className="text-xs text-muted-foreground truncate">{p.title}</div>
                <div className="text-xs text-muted-foreground">{p.city}, {p.country}</div>
                <Link to="/u/$id" params={{ id: p.id }} className="mt-3 inline-block text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground">View profile</Link>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-card border border-border p-5">
          <SectionTitle title="Suggested student peers" link={{ to: "/student-community", label: "Browse students" }} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {peers.map((s) => (
              <div key={s.id} className="rounded-lg border border-border p-3 text-center">
                <img src={s.avatar} alt="" className="w-14 h-14 rounded-full mx-auto" />
                <div className="font-medium text-sm mt-2 truncate">{s.name}</div>
                <div className="text-xs text-muted-foreground truncate">{s.school}</div>
                <div className="text-xs text-muted-foreground">{s.level}</div>
                <Link to="/student-community" className="mt-3 inline-block text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground">View</Link>
              </div>
            ))}
          </div>
        </div>

        <SafetyNote variant="warn">
          Student discussions are for learning support only. Do not share confidential patient information or treat student discussion as final clinical guidance.
        </SafetyNote>
      </div>
    </AppShell>
  );
}

function QA({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  return (
    <Link to={to} className="rounded-xl bg-card border border-border p-4 hover:shadow-md transition flex flex-col items-start gap-2">
      <div className="w-9 h-9 rounded-md bg-primary-soft text-primary flex items-center justify-center"><Icon className="w-4 h-4" /></div>
      <div className="text-xs font-medium leading-tight">{label}</div>
    </Link>
  );
}

function Stat({ icon: Icon, label, value, to }: { icon: any; label: string; value: number; to: string }) {
  return (
    <Link to={to} className="rounded-xl bg-card border border-border p-4 flex items-center gap-3 hover:bg-secondary">
      <div className="w-10 h-10 rounded-md bg-primary-soft text-primary flex items-center justify-center"><Icon className="w-5 h-5" /></div>
      <div>
        <div className="text-2xl font-semibold leading-none">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{label}</div>
      </div>
    </Link>
  );
}

function SectionTitle({ title, link }: { title: string; link: { to: string; label: string } }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h3 className="font-semibold text-foreground">{title}</h3>
      <Link to={link.to} className="text-xs text-primary hover:underline">{link.label}</Link>
    </div>
  );
}

// Avoid unused import warning
void AlertTriangle; void Pill;
