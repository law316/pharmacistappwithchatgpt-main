import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { SafetyNote } from "@/components/safety-note";
import { postService, uploadService, avatarFor } from "@/lib/services";
import type { ApiPost } from "@/lib/services";
import { useAuth } from "@/lib/auth-context";
import { Heart, MessageCircle, Bookmark, Share2, Send, Image as Img, ShieldCheck, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStartConversation } from "@/lib/use-start-conversation";

export const Route = createFileRoute("/feed")({
  head: () => ({ meta: [{ title: "Community Feed — Pharmacist Assistant" }] }),
  component: FeedPage,
});

const CATS = ["Drug information", "Pharmacy practice", "Case discussion", "Public health", "Career", "Research", "Question", "Announcement"];
const VIS = ["Public", "Pharmacists only", "Connections only"] as const;

function FeedPage() {
  const { user, authed, loading: al } = useAuth();
  const navigate = useNavigate();
  const { start: startChat } = useStartConversation();
  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [content, setContent] = useState("");
  const [cat, setCat] = useState(CATS[0]);
  const [vis, setVis] = useState<typeof VIS[number]>("Public");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (!al && !authed) navigate({ to: "/login" }); }, [al, authed, navigate]);

  const refresh = () => postService.list().then((p) => setPosts(Array.isArray(p) ? p : [])).catch((e) => setError(e?.message));
  useEffect(() => { refresh(); }, []);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setUploading(true);
    try { setImageUrl(await uploadService.uploadImageToCloudinary(f)); }
    catch (err: any) { setError(err?.message || "Upload failed"); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !user) return;
    setPosting(true); setError(null);
    try {
      const p = await postService.create({ authorId: user.userId, content, category: cat, visibility: vis, imageUrl });
      setPosts([p, ...posts]);
      setContent(""); setImageUrl("");
    } catch (err: any) { setError(err?.message || "Failed to post"); }
    finally { setPosting(false); }
  };

  const like = async (postId: number) => { try { await postService.like(postId); refresh(); } catch {} };
  const save = async (postId: number) => { try { await postService.save(postId); refresh(); } catch {} };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-4">
        <h1 className="text-2xl font-semibold">Community Feed</h1>
        <SafetyNote>Professional discussion only. Do not share patient-identifiable information.</SafetyNote>

        <form onSubmit={submit} className="rounded-xl bg-card border border-border p-4 space-y-3">
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Share an update, question, or case discussion…" className="w-full p-2 outline-none bg-transparent text-sm resize-none" rows={3} />
          {imageUrl && <img src={imageUrl} alt="" className="rounded-lg max-h-60 object-cover" />}
          <div className="flex flex-wrap gap-2 items-center text-sm">
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="px-2 py-1.5 rounded-md bg-secondary border border-border text-xs">
              {CATS.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={vis} onChange={(e) => setVis(e.target.value as typeof VIS[number])} className="px-2 py-1.5 rounded-md bg-secondary border border-border text-xs">
              {VIS.map((c) => <option key={c}>{c}</option>)}
            </select>
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="text-xs px-2 py-1.5 rounded-md hover:bg-secondary flex items-center gap-1 disabled:opacity-60">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Img className="w-3.5 h-3.5" />} Image
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
            <button disabled={posting} className="ml-auto text-sm px-3 py-1.5 rounded-md bg-primary text-primary-foreground flex items-center gap-1 disabled:opacity-60"><Send className="w-3.5 h-3.5" /> {posting ? "Posting…" : "Post"}</button>
          </div>
          {error && <div className="text-xs text-destructive">{error}</div>}
        </form>

        {posts.map((p) => {
          const a = p.author;
          const name = a?.fullName ?? "User";
          const avatar = avatarFor(name, a?.avatarUrl);
          return (
            <article key={p.id} className="rounded-xl bg-card border border-border p-4">
              <header className="flex items-center gap-3">
                <img src={avatar} alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium flex items-center gap-1">{name} {a?.verified && <ShieldCheck className="w-3.5 h-3.5 text-primary" />}</div>
                  <div className="text-xs text-muted-foreground">{a?.professionalTitle || a?.role || ""} · {a?.city || ""}{a?.country ? `, ${a.country}` : ""} · {p.createdAt}</div>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-secondary">{p.category}</span>
              </header>
              <Link to="/feed/$id" params={{ id: String(p.id) }} className="block mt-3 text-sm whitespace-pre-wrap">{p.content}</Link>
              {p.imageUrl && <img src={p.imageUrl} alt="" className="mt-3 rounded-lg w-full object-cover max-h-80" />}
              {p.clinical && <div className="mt-3 text-xs text-muted-foreground rounded-md bg-warning/10 border border-warning/30 p-2">Professional discussion only. Verify with official guidance before clinical action.</div>}
              <footer className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
                <button onClick={() => like(p.id)} className="flex items-center gap-1 hover:text-foreground"><Heart className={`w-4 h-4 ${p.liked ? "fill-destructive text-destructive" : ""}`} /> {p.likes}</button>
                <Link to="/feed/$id" params={{ id: String(p.id) }} className="flex items-center gap-1 hover:text-foreground"><MessageCircle className="w-4 h-4" /> {p.commentsCount}</Link>
                <button className="flex items-center gap-1 hover:text-foreground"><Share2 className="w-4 h-4" /> Share</button>
                <button onClick={() => save(p.id)} className="flex items-center gap-1 hover:text-foreground"><Bookmark className={`w-4 h-4 ${p.saved ? "fill-primary text-primary" : ""}`} /></button>
                {a && a.id !== user?.userId && <button onClick={() => startChat(a.id)} className="ml-auto text-xs hover:text-foreground">Message author</button>}
              </footer>
            </article>
          );
        })}
        {posts.length === 0 && <div className="text-sm text-muted-foreground text-center py-8">No posts yet. Be the first to share.</div>}
      </div>
    </AppShell>
  );
}
