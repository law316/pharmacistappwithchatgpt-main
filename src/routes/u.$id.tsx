import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { directoryService, postService, avatarFor } from "@/lib/services";
import type { ApiUser, ApiPost } from "@/lib/services";
import { ShieldCheck, MapPin, Briefcase, MessageSquare, UserPlus, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useStartConversation } from "@/lib/use-start-conversation";

export const Route = createFileRoute("/u/$id")({
  head: () => ({ meta: [{ title: "Pharmacist Profile — Pharmacist Assistant" }] }),
  component: ProfileView,
});

function ProfileView() {
  const { id } = Route.useParams();
  const [user, setUser] = useState<ApiUser | null>(null);
  const [myPosts, setMyPosts] = useState<ApiPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { start: startChat, starting, error: chatError } = useStartConversation();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      directoryService.getUserProfile(id).catch(() => null),
      postService.listByUser(Number(id)).catch(() => []),
    ]).then(([u, p]) => {
      setUser(u);
      setMyPosts(Array.isArray(p) ? p : []);
      setLoading(false);
    }).catch((e) => { setError(e?.message || "Failed to load"); setLoading(false); });
  }, [id]);

  if (loading) return <AppShell><div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div></AppShell>;
  if (!user) return <AppShell>Not found. {error && <span className="text-destructive text-xs">{error}</span>}</AppShell>;

  const name = user.fullName;
  const avatar = avatarFor(name, user.avatarUrl);
  const specs = (user.specializations ?? "").split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <AppShell>
      <div className="space-y-5 max-w-4xl">
        <div className="rounded-2xl bg-card border border-border overflow-hidden">
          <div className="h-28 gradient-hero" />
          <div className="p-5 -mt-12 flex flex-wrap items-end gap-4">
            <img src={avatar} alt="" className="w-24 h-24 rounded-full ring-4 ring-card" />
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-semibold flex items-center gap-1">{name} {user.verified && <ShieldCheck className="w-4 h-4 text-primary" />}</h1>
              <div className="text-sm text-muted-foreground">{user.professionalTitle || user.role || ""}{user.role ? ` · ${user.accountType}` : ""}</div>
              <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-3 mt-1">
                {(user.city || user.country) && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {user.city || ""}{user.country ? `, ${user.country}` : ""}</span>}
                {user.organization && <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {user.organization}</span>}
                {user.yearsExperience != null && <span>{user.yearsExperience} yrs experience</span>}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="flex gap-2">
                <button disabled={starting} onClick={() => startChat(user.id)} className="text-sm px-3 py-1.5 rounded-md bg-primary text-primary-foreground flex items-center gap-1 disabled:opacity-60"><UserPlus className="w-4 h-4" /> Connect</button>
                <button disabled={starting} onClick={() => startChat(user.id)} className="text-sm px-3 py-1.5 rounded-md bg-secondary flex items-center gap-1 disabled:opacity-60"><MessageSquare className="w-4 h-4" /> Message</button>
              </div>
              {chatError && <div className="text-xs text-destructive">{chatError}</div>}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2 rounded-xl bg-card border border-border p-5">
            <h2 className="font-medium mb-2">About</h2>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{user.bio || "No bio provided."}</p>
            {specs.length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs uppercase text-muted-foreground mb-2">Specializations</h3>
                <div className="flex flex-wrap gap-1">{specs.map((s) => <span key={s} className="text-xs px-2 py-1 rounded-full bg-primary-soft text-primary">{s}</span>)}</div>
              </div>
            )}
          </div>
          <div className="rounded-xl bg-card border border-border p-5">
            <h3 className="text-xs uppercase text-muted-foreground mb-2">Details</h3>
            <ul className="space-y-2 text-sm">
              {user.school && <li><span className="text-muted-foreground">School:</span> {user.school}</li>}
              {user.level && <li><span className="text-muted-foreground">Level:</span> {user.level}</li>}
              {user.interest && <li><span className="text-muted-foreground">Interest:</span> {user.interest}</li>}
              {!user.school && !user.level && !user.interest && <li className="text-muted-foreground text-xs">No additional details.</li>}
            </ul>
          </div>
        </div>

        <div className="rounded-xl bg-card border border-border p-5">
          <h2 className="font-medium mb-3">Recent posts</h2>
          {myPosts.length === 0 && <div className="text-sm text-muted-foreground">No posts yet.</div>}
          <ul className="divide-y divide-border">
            {myPosts.map((post) => (
              <li key={post.id} className="py-3">
                <Link to="/feed/$id" params={{ id: String(post.id) }} className="text-sm font-medium hover:underline">{post.content.slice(0, 100)}{post.content.length > 100 ? "…" : ""}</Link>
                <div className="text-xs text-muted-foreground">{post.category} · {post.createdAt}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
