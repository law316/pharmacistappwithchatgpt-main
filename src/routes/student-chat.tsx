import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { SafetyNote } from "@/components/safety-note";
import { useEffect, useRef, useState } from "react";
import { Send, Paperclip, Image as Img, Mic, MessagesSquare } from "lucide-react";
import { studentChatService } from "@/lib/services";
import { studentChannels, students, type ChannelMessage } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/student-chat")({
  head: () => ({ meta: [{ title: "Student Chat — Pharmacist Assistant" }] }),
  component: StudentChat,
});

function StudentChat() {
  const { user, isStudent } = useAuth();
  const [active, setActive] = useState(studentChannels[0].id);
  const [msgs, setMsgs] = useState<ChannelMessage[]>([]);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { studentChatService.listMessages(active).then(setMsgs); }, [active]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  if (!isStudent) {
    return (
      <AppShell>
        <div className="rounded-xl bg-card border border-border p-6 text-center">
          <MessagesSquare className="w-8 h-8 mx-auto text-primary" />
          <h2 className="mt-2 font-semibold">Student Chat is for pharmacy students</h2>
          <p className="text-sm text-muted-foreground mt-1">Switch to a student account to access channels.</p>
          <Link to="/dashboard" className="mt-4 inline-block px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm">Back to dashboard</Link>
        </div>
      </AppShell>
    );
  }

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const m = await studentChatService.sendMessage(active, user?.id ?? "me", text);
    setMsgs((x) => [...x, m]);
    setText("");
    // Mock reply from a random student in same channel
    setTimeout(async () => {
      const replies = ["Great point!", "Saving that 📚", "Anyone has more on this?", "Thanks for sharing.", "I'll add to my notes."];
      const peers = students.filter((s) => s.id !== user?.id);
      const peer = peers[Math.floor(Math.random() * peers.length)];
      const reply = await studentChatService.sendMessage(active, peer.id, replies[Math.floor(Math.random() * replies.length)]);
      setMsgs((x) => [...x, reply]);
    }, 1500);
  };

  return (
    <AppShell>
      <div className="space-y-3">
        <SafetyNote variant="warn">
          Student discussions are for learning support only. Do not share confidential patient information or treat student discussion as final clinical guidance.
        </SafetyNote>
        <div className="rounded-xl bg-card border border-border h-[calc(100vh-14rem)] grid grid-cols-1 md:grid-cols-[260px_1fr] overflow-hidden">
          <aside className="border-r border-border flex flex-col min-h-0">
            <div className="p-3 border-b border-border font-medium text-sm">Channels</div>
            <ul className="flex-1 overflow-y-auto">
              {studentChannels.map((c) => (
                <li key={c.id}>
                  <button onClick={() => setActive(c.id)} className={`w-full text-left p-3 hover:bg-secondary ${active === c.id ? "bg-secondary" : ""}`}>
                    <div className="text-sm font-medium"># {c.name}</div>
                    <div className="text-xs text-muted-foreground line-clamp-1">{c.description}</div>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
          <section className="flex flex-col min-h-0">
            <header className="h-14 border-b border-border px-4 flex items-center gap-3">
              <div className="text-sm font-medium"># {studentChannels.find((c) => c.id === active)?.name}</div>
              <div className="text-xs text-muted-foreground hidden sm:block">{studentChannels.find((c) => c.id === active)?.description}</div>
            </header>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {msgs.map((m) => {
                const sender = students.find((s) => s.id === m.senderId);
                const me = m.senderId === user?.id;
                return (
                  <div key={m.id} className={`flex gap-2 ${me ? "justify-end" : ""}`}>
                    {!me && <img src={sender?.avatar ?? `https://i.pravatar.cc/40?u=${m.senderId}`} className="w-8 h-8 rounded-full" alt="" />}
                    <div className={`max-w-[75%] ${me ? "items-end" : ""}`}>
                      <div className="text-xs text-muted-foreground mb-0.5">
                        {me ? "You" : (sender?.name ?? "Student")} · {m.time}
                      </div>
                      <div className={`px-3 py-2 rounded-2xl text-sm ${me ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-secondary rounded-bl-sm"}`}>
                        {m.content}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>
            <form onSubmit={send} className="border-t border-border p-3 flex items-center gap-2">
              <button type="button" className="p-2 text-muted-foreground hover:text-foreground"><Paperclip className="w-4 h-4" /></button>
              <button type="button" className="p-2 text-muted-foreground hover:text-foreground"><Img className="w-4 h-4" /></button>
              <button type="button" className="p-2 text-muted-foreground hover:text-foreground"><Mic className="w-4 h-4" /></button>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message #${studentChannels.find((c) => c.id === active)?.name}`} className="flex-1 px-3 py-2 rounded-md bg-secondary text-sm outline-none" />
              <button className="px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm flex items-center gap-1"><Send className="w-4 h-4" /></button>
            </form>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
