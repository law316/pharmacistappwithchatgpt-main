import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { Search, MapPin, MessageSquare, GraduationCap } from "lucide-react";
import { useMemo, useState } from "react";
import { students, STUDENT_INTERESTS, STUDENT_LEVELS } from "@/lib/mock-data";
import { useStartConversation } from "@/lib/use-start-conversation";

export const Route = createFileRoute("/student-community")({
  head: () => ({ meta: [{ title: "Student Community — Pharmacist Assistant" }] }),
  component: StudentCommunity,
});

function StudentCommunity() {
  const { start: startChat, starting, error: chatError } = useStartConversation();
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("All");
  const [school, setSchool] = useState("");
  const [level, setLevel] = useState("All");
  const [interest, setInterest] = useState("All");

  const countries = useMemo(() => ["All", ...Array.from(new Set(students.map((s) => s.country)))], []);

  const list = useMemo(() => students.filter((s) => {
    if (q && !s.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (country !== "All" && s.country !== country) return false;
    if (school && !s.school.toLowerCase().includes(school.toLowerCase())) return false;
    if (level !== "All" && s.level !== level) return false;
    if (interest !== "All" && !s.interests.includes(interest)) return false;
    return true;
  }), [q, country, school, level, interest]);

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-primary" />
          <h1 className="text-2xl font-semibold">Student Community</h1>
        </div>
        <div className="rounded-xl bg-card border border-border p-4 grid md:grid-cols-5 gap-2 text-sm">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search students…" className="w-full pl-9 pr-3 py-2 rounded-md bg-secondary outline-none" />
          </div>
          <select value={country} onChange={(e) => setCountry(e.target.value)} className="px-3 py-2 rounded-md bg-secondary">
            {countries.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input value={school} onChange={(e) => setSchool(e.target.value)} placeholder="School / University" className="px-3 py-2 rounded-md bg-secondary outline-none" />
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-3 py-2 rounded-md bg-secondary">
            {["All", ...STUDENT_LEVELS].map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={interest} onChange={(e) => setInterest(e.target.value)} className="md:col-span-5 px-3 py-2 rounded-md bg-secondary">
            {["All", ...STUDENT_INTERESTS].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((s) => (
            <div key={s.id} className="rounded-xl bg-card border border-border p-4">
              <div className="flex gap-3">
                <img src={s.avatar} alt="" className="w-14 h-14 rounded-full" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate flex items-center gap-1">{s.name}<span className="text-[10px] px-1.5 py-0.5 rounded bg-primary-soft text-primary">Student</span></div>
                  <div className="text-xs text-muted-foreground truncate">{s.school}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> {s.city}, {s.country}</div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground mt-2">{s.level}</div>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{s.bio}</p>
              <div className="flex flex-wrap gap-1 mt-2">{s.interests.slice(0, 3).map((i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-primary-soft text-primary">{i}</span>)}</div>
              <div className="mt-3 flex gap-1.5">
                <button disabled={starting} onClick={() => startChat(s.id)} className="flex-1 text-xs px-2 py-1.5 rounded-md bg-primary text-primary-foreground flex items-center justify-center gap-1 disabled:opacity-60"><MessageSquare className="w-3.5 h-3.5" /> Message</button>
                <button className="flex-1 text-xs px-2 py-1.5 rounded-md bg-secondary">View Profile</button>
              </div>
            </div>
          ))}
          {list.length === 0 && <div className="col-span-full text-sm text-muted-foreground text-center py-8">No students match your filters.</div>}
        </div>
        {chatError && <div className="text-xs text-destructive">{chatError}</div>}
      </div>
    </AppShell>
  );
}
