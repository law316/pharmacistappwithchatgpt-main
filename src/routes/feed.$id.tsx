import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { postService, commentService, avatarFor } from "@/lib/services";
import type { ApiPost, ApiComment } from "@/lib/services";
import { useAuth } from "@/lib/auth-context";
import { ArrowLeft, Send, ShieldCheck, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useStartConversation } from "@/lib/use-start-conversation";

export const Route = createFileRoute("/feed/$id")({
  head: () => ({ meta: [{ title: "Post — Pharmacist Assistant" }] }),
  component: PostDetail,
});

function PostDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const [post, setPost] = useState<ApiPost | null>(null);
  const [list, setList] = useState<ApiComment[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const { start: startChat } = useStartConversation();

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      postService.get(id).catch(() => null),
      commentService.listByPost(Number(id)).catch(() => []),
    ]).then(([p, c]) => {
      if (!alive) return;
      setPost(p);
      setList(Array.isArray(c) ? c : []);
      setLoading(false);
    });
    return () => { alive = false; };
  }, [id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    setPosting(true); setError(null);
    try {
      const c = await commentService.create(Number(id), user.userId, text);
      setList([...list, c]);
      setText("");
    } catch (err: any) { setError(err?.message || "Failed to comment"); }
    finally { setPosting(false); }
  };

  if (loading) return <AppShell><div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div></AppShell>;
  if (!post) return <AppShell>Not found. <Link to="/feed" className="text-primary">Back</Link></AppShell>;

  const a = post.author;
  const authorName = a?.fullName ?? "User";
  const authorAvatar = avatarFor(authorName, a?.avatarUrl);

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-4">
        <Link to="/feed" className="text-sm text-primary inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Back to feed</Link>
        <article className="rounded-xl bg-card border border-border p-4">
          <header className="flex items-center gap-3">
            <img src={authorAvatar} alt="" className="w-10 h-10 rounded-full" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium flex items-center gap-1">{authorName} {a?.verified && <ShieldCheck className="w-3.5 h-3.5 text-primary" />}</div>
              <div className="text-xs text-muted-foreground">{a?.professionalTitle || a?.role || ""} · {post.createdAt}</div>
            </div>
            {a && a.id !== user?.userId && <button onClick={() => startChat(a.id)} className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground">Message</button>}
          </header>
          <p className="mt-3 text-sm whitespace-pre-wrap">{post.content}</p>
          {post.imageUrl && <img src={post.imageUrl} alt="" className="mt-3 rounded-lg w-full object-cover max-h-80" />}
        </article>
        <section className="rounded-xl bg-card border border-border p-4 space-y-3">
          <h2 className="font-medium">Comments ({list.length})</h2>
          {list.map((c) => {
            const cu = c.author;
            const cname = cu?.fullName ?? "User";
            const cavatar = avatarFor(cname, cu?.avatarUrl);
            return (
              <div key={c.id} className="flex gap-3">
                <img src={cavatar} alt="" className="w-8 h-8 rounded-full" />
                <div className="flex-1">
                  <div className="text-sm"><span className="font-medium">{cname}</span> <span className="text-xs text-muted-foreground">· {c.createdAt}</span></div>
                  <div className="text-sm whitespace-pre-wrap">{c.content}</div>
                </div>
              </div>
            );
          })}
          {list.length === 0 && <div className="text-sm text-muted-foreground">No comments yet.</div>}
          <form onSubmit={submit} className="flex gap-2 pt-2 border-t border-border">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a reply…" className="flex-1 px-3 py-2 rounded-md bg-secondary outline-none text-sm" />
            <button disabled={posting} className="px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm flex items-center gap-1 disabled:opacity-60"><Send className="w-3.5 h-3.5" /> {posting ? "…" : "Reply"}</button>
          </form>
          {error && <div className="text-xs text-destructive">{error}</div>}
        </section>
      </div>
    </AppShell>
  );
}
