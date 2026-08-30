// Global private-message alerts: polling, sound, browser notification, unread badge.
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { messagingService } from "./services";
import { useAuth } from "./auth-context";


const SOUND_KEY = "alerts_sound";
const BROWSER_KEY = "alerts_browser";
const LAST_SEEN_KEY = "alerts_last_seen"; // map convId -> lastMessage signature

export function getAlertPref(key: typeof SOUND_KEY | typeof BROWSER_KEY, def: boolean) {
  if (typeof window === "undefined") return def;
  const v = localStorage.getItem(key);
  if (v == null) return def;
  return v === "1";
}
export type AlertPrefKey = typeof SOUND_KEY | typeof BROWSER_KEY;
export function setAlertPref(key: AlertPrefKey, val: boolean) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, val ? "1" : "0");
}
export const ALERT_KEYS: { SOUND: AlertPrefKey; BROWSER: AlertPrefKey } = { SOUND: SOUND_KEY, BROWSER: BROWSER_KEY };

let audioCtx: AudioContext | null = null;
function beep() {
  try {
    if (typeof window === "undefined") return;
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    const ctx = audioCtx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = 880;
    g.gain.value = 0.0001;
    o.connect(g); g.connect(ctx.destination);
    const t = ctx.currentTime;
    g.gain.exponentialRampToValueAtTime(0.15, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.start(t); o.stop(t + 0.3);
  } catch {}
}

export async function requestBrowserNotifications(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission === "granted") { setAlertPref(BROWSER_KEY, true); return true; }
  if (Notification.permission === "denied") return false;
  const p = await Notification.requestPermission();
  const ok = p === "granted";
  if (ok) setAlertPref(BROWSER_KEY, true);
  return ok;
}

function readSeen(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(LAST_SEEN_KEY) || "{}"); } catch { return {}; }
}
function writeSeen(map: Record<string, string>) {
  try { localStorage.setItem(LAST_SEEN_KEY, JSON.stringify(map)); } catch {}
}

// Global subscribers for unread total
type Sub = (n: number) => void;
const subs = new Set<Sub>();
let currentUnread = 0;
function setUnread(n: number) {
  currentUnread = n;
  subs.forEach((f) => f(n));
}

export function useUnreadMessages() {
  const [n, setN] = useState(currentUnread);
  useEffect(() => {
    const f: Sub = (v) => setN(v);
    subs.add(f);
    setN(currentUnread);
    return () => { subs.delete(f); };
  }, []);
  return n;
}

// Mount once at app shell. Polls every 12s.
export function useMessageAlertsPoller() {
  const { authed, user } = useAuth();
  useEffect(() => {
    if (!authed || !user) { setUnread(0); return; }
    let cancelled = false;
    let firstRun = true;

    const tick = async () => {
      try {
        const list = await messagingService.listConversations(user.userId);
        if (cancelled || !Array.isArray(list)) return;
        const seen = readSeen();
        const next = { ...seen };
        let totalUnread = 0;
        let newestPartnerName: string | null = null;
        let hasNew = false;

        for (const c of list) {
          const id = String((c as any).conversationId ?? c.id);
          const sig = `${c.lastTime ?? ""}::${c.lastMessage ?? ""}::${c.unread ?? 0}`;
          totalUnread += c.unread ?? 0;
          const prev = seen[id];
          if (prev !== sig) {
            next[id] = sig;
            // First run is just baseline — do not alert.
            if (!firstRun && (c.unread ?? 0) > 0) {
              hasNew = true;
              newestPartnerName = c.otherUser?.fullName ?? newestPartnerName ?? "Someone";
            }
          }
        }
        writeSeen(next);
        setUnread(totalUnread);

        if (hasNew) {
          // Don't ring if user is already on /messages
          const onMessages = typeof window !== "undefined" && window.location.pathname.startsWith("/messages");
          if (!onMessages) {
            if (getAlertPref(SOUND_KEY, true)) beep();
            toast("New client message on Pharmacon.", {
              description: newestPartnerName ? `From ${newestPartnerName}` : undefined,
              action: {
                label: "Open",
                onClick: () => { try { window.location.href = "/messages"; } catch {} },
              },
            });
            if (getAlertPref(BROWSER_KEY, false) && typeof Notification !== "undefined" && Notification.permission === "granted") {
              try {
                const n = new Notification("New client message on Pharmacon.", {
                  body: newestPartnerName ? `From ${newestPartnerName}` : "Open Pharmacon to reply.",
                  tag: "pa-msg",
                });
                n.onclick = () => { try { window.focus(); window.location.href = "/messages"; } catch {} };
              } catch {}
            }
          }
        }

        firstRun = false;
      } catch {}
    };

    tick();
    const t = setInterval(tick, 12000);
    return () => { cancelled = true; clearInterval(t); };
  }, [authed, user?.userId]);
}
