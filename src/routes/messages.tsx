import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { SafetyNote } from "@/components/safety-note";
import { messagingService, avatarFor } from "@/lib/services";
import type { ApiConversation, ApiMessage } from "@/lib/services";
import { useAuth } from "@/lib/auth-context";
import {
  Search,
  Send,
  ShieldCheck,
  Loader2,
  RefreshCw,
  Bell,
  Volume2,
  Image as ImageIcon,
  Film,
  X,
  ArrowDown,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ACTIVE_CONV_KEY } from "@/lib/use-start-conversation";
import { ALERT_KEYS, getAlertPref, setAlertPref, requestBrowserNotifications } from "@/lib/message-alerts";
import { uploadImageToCloudinary, uploadVideoToCloudinary, isClientLikeAccount } from "@/lib/api";

const ACTIVE_PRIVATE_KEY = "activePrivateConversationId";

export const Route = createFileRoute("/messages")({
  head: () => ({ meta: [{ title: "Messages — Pharmacist Assistant" }] }),
  component: Messages,
});

function Messages() {
  const { user, authed, loading: al } = useAuth();
  const navigate = useNavigate();
  const [convs, setConvs] = useState<ApiConversation[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [msgs, setMsgs] = useState<ApiMessage[]>([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("");
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newMessagesWhileReading, setNewMessagesWhileReading] = useState(false);

  const messagesAreaRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const shouldStickToBottomRef = useRef(true);
  const forceScrollRef = useRef(false);
  const lastMessageCountRef = useRef(0);

  const convKey = (c: ApiConversation) => (c as any).conversationId ?? c.id;

  useEffect(() => {
    if (!al && !authed) navigate({ to: "/login" });
  }, [al, authed, navigate]);

  const isNearBottom = () => {
    const el = messagesAreaRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    requestAnimationFrame(() => {
      endRef.current?.scrollIntoView({ behavior, block: "end" });
    });
  };

  const onMessagesScroll = () => {
    shouldStickToBottomRef.current = isNearBottom();
    if (shouldStickToBottomRef.current) {
      setNewMessagesWhileReading(false);
    }
  };

  const loadConvs = async (preferStored = false, silent = false) => {
    if (!user) return;
    if (!silent) setLoadingConvs(true);
    try {
      const list = await messagingService.listConversations(user.userId);
      const arr = Array.isArray(list) ? list : [];
      setConvs(arr);
      if (arr.length) {
        let target: number | null = null;
        if (preferStored && typeof window !== "undefined") {
          const startStored = localStorage.getItem(ACTIVE_CONV_KEY);
          if (startStored) {
            const sid = Number(startStored);
            if (arr.some((c) => convKey(c) === sid)) target = sid;
            localStorage.removeItem(ACTIVE_CONV_KEY);
          }
          if (target == null) {
            const lastStored = localStorage.getItem(ACTIVE_PRIVATE_KEY);
            if (lastStored) {
              const sid = Number(lastStored);
              if (arr.some((c) => convKey(c) === sid)) target = sid;
            }
          }
        }
        if (target == null && active == null) target = (arr[0] as any).conversationId ?? arr[0].id;
        if (target != null) {
          forceScrollRef.current = true;
          setActive(target);
          try { localStorage.setItem(ACTIVE_PRIVATE_KEY, String(target)); } catch {}
        }
      }
    } catch (e: any) {
      if (!silent) setError(e?.message || "Failed to load conversations");
    } finally {
      if (!silent) setLoadingConvs(false);
    }
  };

  useEffect(() => {
    loadConvs(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.userId]);

  const markActiveRead = async () => {
    if (active == null || !user) return;
    try {
      await messagingService.markRead(active, user.userId);
      setConvs((cs) => cs.map((c) => (convKey(c) === active ? { ...c, unread: 0 } : c)));
    } catch {}
  };

  const loadMessages = async (conversationId: number, silent = false) => {
    if (!user) return;
    if (!silent) setLoadingMsgs(true);
    try {
      const m = await messagingService.listMessages(conversationId, user.userId);
      setMsgs(Array.isArray(m) ? m : []);
    } catch (e: any) {
      if (!silent) setError(e?.message || "Failed to load messages");
    } finally {
      if (!silent) setLoadingMsgs(false);
    }
  };

  useEffect(() => {
    if (active == null || !user) {
      setMsgs([]);
      return;
    }
    forceScrollRef.current = true;
    setNewMessagesWhileReading(false);
    loadMessages(active);
    markActiveRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, user?.userId]);

  useEffect(() => {
    if (active == null || !user) return;
    const id = setInterval(() => {
      const wasNearBottom = isNearBottom();
      shouldStickToBottomRef.current = wasNearBottom;
      loadMessages(active, true);
      messagingService.listConversations(user.userId)
        .then((list) => {
          if (Array.isArray(list)) {
            setConvs(list.map((c) => (convKey(c) === active ? { ...c, unread: 0 } : c)));
          }
        })
        .catch(() => {});
      if (wasNearBottom) markActiveRead();
    }, 8000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, user?.userId]);

  useEffect(() => {
    const currentCount = msgs.length;
    const previousCount = lastMessageCountRef.current;
    const hasNewMessages = currentCount > previousCount;
    lastMessageCountRef.current = currentCount;

    if (forceScrollRef.current || shouldStickToBottomRef.current) {
      forceScrollRef.current = false;
      scrollToBottom(forceScrollRef.current ? "auto" : "smooth");
      setNewMessagesWhileReading(false);
      return;
    }

    if (hasNewMessages && !shouldStickToBottomRef.current) {
      setNewMessagesWhileReading(true);
    }
  }, [msgs]);

  const [attachment, setAttachment] = useState<{ url: string; type: "image" | "video" } | null>(null);
  const [uploading, setUploading] = useState(false);
  const imgInputRef = useRef<HTMLInputElement>(null);
  const vidInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File, type: "image" | "video") => {
    setUploading(true);
    setError(null);
    try {
      const url = type === "image" ? await uploadImageToCloudinary(file) : await uploadVideoToCloudinary(file);
      setAttachment({ url, type });
    } catch (err: any) {
      setError(err?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!text.trim() && !attachment) || active == null || !user) return;
    const conv = convs.find((c) => convKey(c) === active);
    const receiverId = conv?.otherUserId ?? conv?.otherUser?.id;
    if (!receiverId) {
      setError("Message could not be sent.");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const m = await messagingService.sendMessage({
        conversationId: active,
        senderId: user.userId,
        receiverId,
        content: text || (attachment ? (attachment.type === "image" ? "[image]" : "[video]") : ""),
        attachmentUrl: attachment?.url || "",
        attachmentType: attachment?.type || "",
      });
      forceScrollRef.current = true;
      shouldStickToBottomRef.current = true;
      setMsgs((x) => [...x, m]);
      setText("");
      setAttachment(null);
      loadConvs(false, true);
    } catch (err: any) {
      setError(err?.message || "Message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  const activeConv = convs.find((c) => convKey(c) === active) ?? null;
  const partner = activeConv?.otherUser;
  const partnerName = partner?.fullName ?? "User";
  const partnerAvatar = avatarFor(partnerName, partner?.avatarUrl);
  const filtered = convs.filter((c) => (c.otherUser?.fullName ?? "").toLowerCase().includes(filter.toLowerCase()));
  const hasConvs = convs.length > 0;

  return (
    <AppShell>
      <AlertSettingsBar user={user} />
      <div className="rounded-2xl bg-card border border-border h-[calc(100dvh-10rem)] min-h-[620px] grid grid-cols-1 md:grid-cols-[330px_minmax(0,1fr)] overflow-hidden shadow-sm">
        <aside className="border-r border-border flex flex-col min-h-0 bg-card">
          <div className="p-3 border-b border-border">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search conversations…"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-secondary text-sm outline-none"
              />
            </div>
          </div>
          <ul className="flex-1 overflow-y-auto divide-y divide-border/60">
            {loadingConvs && <li className="p-4 text-xs text-muted-foreground flex items-center gap-2"><Loader2 className="w-3 h-3 animate-spin" /> Loading…</li>}
            {!loadingConvs && filtered.length === 0 && <li className="p-4 text-xs text-muted-foreground text-center">No conversations yet.</li>}
            {filtered.map((c) => {
              const u = c.otherUser;
              const uname = u?.fullName ?? "User";
              const uavatar = avatarFor(uname, u?.avatarUrl);
              const cid = convKey(c);
              const unread = c.unread ?? 0;
              return (
                <li key={cid}>
                  <button
                    onClick={() => {
                      forceScrollRef.current = true;
                      setActive(cid);
                      try { localStorage.setItem(ACTIVE_PRIVATE_KEY, String(cid)); } catch {}
                    }}
                    className={`w-full text-left p-3.5 flex gap-3 transition ${active === cid ? "bg-primary-soft" : unread > 0 ? "bg-secondary/70" : "hover:bg-secondary/70"}`}
                  >
                    <div className="relative shrink-0">
                      <img src={uavatar} alt="" className="w-11 h-11 rounded-full object-cover" />
                      {c.online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success ring-2 ring-card" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-sm truncate ${unread > 0 ? "font-semibold" : "font-medium"}`}>{uname}</span>
                        <span className="text-[11px] text-muted-foreground shrink-0">{c.lastTime || ""}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary-soft text-primary">{isClientLikeAccount(u?.accountType) ? "Client" : "Pharmacist"}</span>
                        {u?.verified && <span className="text-[9px] px-1.5 py-0.5 rounded bg-success/15 text-success">Verified</span>}
                      </div>
                      <div className={`text-xs truncate mt-1 ${unread > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}>{c.lastMessage || "No messages yet"}</div>
                    </div>
                    {unread > 0 && <span className="text-[10px] px-1.5 py-0.5 min-w-[20px] h-5 rounded-full bg-primary text-primary-foreground self-center flex items-center justify-center">{unread}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <section className="flex flex-col min-h-0 bg-surface/50">
          {activeConv ? (
            <>
              <header className="h-16 shrink-0 border-b border-border px-4 flex items-center gap-3 bg-card">
                <img src={partnerAvatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold flex items-center gap-1 truncate">{partnerName} {partner?.verified && <ShieldCheck className="w-3.5 h-3.5 text-primary" />}</div>
                  <div className="text-xs text-muted-foreground truncate">{activeConv.online ? "Online" : "Offline"} · {partner?.professionalTitle || partner?.role || "Pharmacon user"}</div>
                </div>
                <button
                  onClick={() => {
                    if (active != null && user) {
                      forceScrollRef.current = true;
                      setLoadingMsgs(true);
                      messagingService.listMessages(active, user.userId)
                        .then((m) => setMsgs(Array.isArray(m) ? m : []))
                        .catch(() => {})
                        .finally(() => setLoadingMsgs(false));
                    }
                  }}
                  className="text-xs px-3 py-2 rounded-xl bg-secondary flex items-center gap-1 hover:bg-secondary/80"
                  title="Refresh"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </header>

              <div className="px-4 pt-3 bg-surface/50 shrink-0">
                <SafetyNote>Do not share confidential patient information. Keep discussions professional and privacy-safe.</SafetyNote>
              </div>

              <div ref={messagesAreaRef} onScroll={onMessagesScroll} className="relative flex-1 overflow-y-auto px-4 md:px-8 py-5 space-y-3 scroll-smooth">
                {loadingMsgs && <div className="text-xs text-muted-foreground flex items-center gap-2"><Loader2 className="w-3 h-3 animate-spin" /> Loading…</div>}
                {msgs.map((m) => {
                  const me = m.senderId === user?.userId || m.mine === true;
                  const isImg = m.attachmentType === "image" && m.attachmentUrl;
                  const isVid = m.attachmentType === "video" && m.attachmentUrl;
                  return (
                    <div key={m.id} className={`flex ${me ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[86%] md:max-w-[70%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm break-words ${me ? "bg-primary text-primary-foreground rounded-br-md" : "bg-card border border-border text-foreground rounded-bl-md"}`}>
                        {isImg && <a href={m.attachmentUrl} target="_blank" rel="noreferrer"><img src={m.attachmentUrl} alt="attachment" className="rounded-xl max-w-full max-h-72 mb-1" /></a>}
                        {isVid && <video src={m.attachmentUrl} controls className="rounded-xl max-w-full max-h-72 mb-1" />}
                        {m.content && m.content !== "[image]" && m.content !== "[video]" && <div className="whitespace-pre-wrap">{m.content}</div>}
                        <div className={`text-[10px] mt-1.5 flex items-center justify-end gap-1 ${me ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
                          <span>{formatMsgTime(m.time || m.createdAt || "")}</span>
                          {me && <span aria-label={m.read ? "Read" : "Sent"}>{m.read ? "✓✓ Read" : "✓ Sent"}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {!loadingMsgs && msgs.length === 0 && <div className="text-xs text-muted-foreground text-center py-10">No messages yet. Start the conversation.</div>}
                <div ref={endRef} />

                {newMessagesWhileReading && (
                  <button
                    type="button"
                    onClick={() => {
                      shouldStickToBottomRef.current = true;
                      setNewMessagesWhileReading(false);
                      scrollToBottom();
                      markActiveRead();
                    }}
                    className="sticky bottom-3 left-1/2 mx-auto flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-lg"
                  >
                    <ArrowDown className="h-3.5 w-3.5" /> New messages
                  </button>
                )}
              </div>

              {attachment && (
                <div className="border-t border-border px-3 py-2 flex items-center gap-2 bg-card">
                  {attachment.type === "image"
                    ? <img src={attachment.url} className="w-12 h-12 rounded object-cover" alt="preview" />
                    : <video src={attachment.url} className="w-16 h-12 rounded object-cover" />}
                  <span className="text-xs text-muted-foreground flex-1 truncate">{attachment.type} ready to send</span>
                  <button type="button" onClick={() => setAttachment(null)} className="p-1 rounded hover:bg-secondary" aria-label="Remove attachment"><X className="w-4 h-4" /></button>
                </div>
              )}

              <form onSubmit={send} className="shrink-0 border-t border-border p-3 flex items-end gap-2 bg-card">
                <input ref={imgInputRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f, "image"); e.currentTarget.value = ""; }} />
                <input ref={vidInputRef} type="file" accept="video/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f, "video"); e.currentTarget.value = ""; }} />
                <button type="button" onClick={() => imgInputRef.current?.click()} disabled={uploading} className="h-11 w-11 shrink-0 rounded-xl hover:bg-secondary text-muted-foreground disabled:opacity-60 flex items-center justify-center" title="Attach image"><ImageIcon className="w-4 h-4" /></button>
                <button type="button" onClick={() => vidInputRef.current?.click()} disabled={uploading} className="h-11 w-11 shrink-0 rounded-xl hover:bg-secondary text-muted-foreground disabled:opacity-60 flex items-center justify-center" title="Attach video"><Film className="w-4 h-4" /></button>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  rows={1}
                  placeholder={uploading ? "Uploading…" : "Type your message…"}
                  className="max-h-32 min-h-[46px] flex-1 resize-none px-4 py-3 rounded-2xl bg-secondary text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button disabled={sending || uploading || (!text.trim() && !attachment)} className="h-11 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1 disabled:opacity-60"><Send className="w-4 h-4" /></button>
              </form>
              {error && <div className="px-4 pb-2 text-xs text-destructive bg-card">{error}</div>}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-sm text-muted-foreground p-6 text-center gap-3">
              {hasConvs ? (
                <p>Select a conversation from the list.</p>
              ) : (
                <>
                  <p>No conversations yet. Go to Directory and message a pharmacist or student.</p>
                  <Link to="/directory" className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground">Open Directory</Link>
                </>
              )}
              {error && <p className="text-destructive text-xs">{error}</p>}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

function AlertSettingsBar({ user }: { user: { email?: string } | null }) {
  const [sound, setSound] = useState<boolean>(() => getAlertPref(ALERT_KEYS.SOUND, true));
  const [browser, setBrowser] = useState<boolean>(() => getAlertPref(ALERT_KEYS.BROWSER, false));
  const [permState, setPermState] = useState<string>(() => (typeof window !== "undefined" && "Notification" in window) ? Notification.permission : "unsupported");

  const toggleSound = () => {
    const v = !sound;
    setSound(v);
    setAlertPref(ALERT_KEYS.SOUND, v);
  };

  const toggleBrowser = async () => {
    if (!browser) {
      const ok = await requestBrowserNotifications();
      setBrowser(ok);
      setPermState((typeof window !== "undefined" && "Notification" in window) ? Notification.permission : "unsupported");
    } else {
      setBrowser(false);
      setAlertPref(ALERT_KEYS.BROWSER, false);
    }
  };

  return (
    <div className="mb-3 rounded-xl bg-card border border-border p-3 flex flex-wrap items-center gap-3 text-xs">
      <div className="flex items-center gap-1.5 font-medium text-foreground"><Bell className="w-3.5 h-3.5 text-primary" /> Message Alerts</div>
      <label className="inline-flex items-center gap-1.5 cursor-pointer">
        <input type="checkbox" checked={sound} onChange={toggleSound} className="accent-primary" />
        <Volume2 className="w-3.5 h-3.5" /> Sound
      </label>
      <label className="inline-flex items-center gap-1.5 cursor-pointer">
        <input type="checkbox" checked={browser && permState === "granted"} onChange={toggleBrowser} className="accent-primary" />
        Browser notifications {permState === "denied" && <span className="text-destructive">(blocked)</span>}
      </label>
      <span className="text-muted-foreground ml-auto">
        {user?.email ? <>Your email: {user.email} · </> : null}
        Offline email alerts are sent by the backend when new messages or consultation updates arrive.
      </span>
    </div>
  );
}

function formatMsgTime(value: string) {
  if (!value) return "";
  try {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
  } catch {}
  return value;
}
