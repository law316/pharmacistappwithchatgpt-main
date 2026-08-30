import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { notificationService } from "@/lib/services";
import { pharmacists, type Notification } from "@/lib/mock-data";
import { Heart, MessageSquare, Mail, UserPlus, BookOpen, BellOff, CheckCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [{ title: "Notifications — Pharmacist Assistant" }] }),
  component: NotificationsPage,
});

const TABS = [
  { key: "all", label: "All" },
  { key: "like", label: "Likes" },
  { key: "comment", label: "Comments" },
  { key: "message", label: "Messages" },
  { key: "connection", label: "Connections" },
  { key: "knowledge", label: "Knowledge base" },
] as const;

const ICONS = {
  like: Heart,
  comment: MessageSquare,
  message: Mail,
  connection: UserPlus,
  knowledge: BookOpen,
} as const;

function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");

  useEffect(() => { notificationService.list().then(setItems); }, []);

  const filtered = useMemo(
    () => (tab === "all" ? items : items.filter((n) => n.type === tab)),
    [tab, items],
  );
  const unread = items.filter((n) => !n.read).length;

  const markAll = async () => {
    await notificationService.markAllRead();
    setItems((xs) => xs.map((n) => ({ ...n, read: true })));
  };
  const markOne = async (id: string) => {
    await notificationService.markRead(id);
    setItems((xs) => xs.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Notifications</h1>
            <p className="text-sm text-muted-foreground">{unread} unread</p>
          </div>
          <button onClick={markAll} className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border border-border hover:bg-secondary">
            <CheckCheck className="w-4 h-4" /> Mark all as read
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 rounded-full text-xs ${tab === t.key ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <ul className="rounded-xl bg-card border border-border divide-y divide-border overflow-hidden">
          {filtered.length === 0 && (
            <li className="p-10 text-center text-muted-foreground">
              <BellOff className="w-6 h-6 mx-auto mb-2" />
              <div className="text-sm">No notifications here yet.</div>
            </li>
          )}
          {filtered.map((n) => {
            const Icon = ICONS[n.type];
            const actor = n.actorId ? pharmacists.find((p) => p.id === n.actorId) : null;
            return (
              <li key={n.id} className={`p-4 flex gap-3 hover:bg-secondary/40 ${!n.read ? "bg-primary/5" : ""}`}>
                <div className="relative shrink-0">
                  {actor ? (
                    <img src={actor.avatar} alt="" className="w-10 h-10 rounded-full" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary">
                      <Icon className="w-5 h-5" />
                    </div>
                  )}
                  {actor && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center ring-2 ring-card">
                      <Icon className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <Link to={n.link} onClick={() => markOne(n.id)} className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{n.title}</span>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{n.body}</p>
                  <span className="text-xs text-muted-foreground">{n.time} ago</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </AppShell>
  );
}
