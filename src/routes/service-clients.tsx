import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Briefcase, Users, CheckCircle2, Wallet, MessageSquare, Send, ShieldAlert,
  ArrowRight, X, Image as ImageIcon, Film, RefreshCw, Loader2, AlertTriangle,
  BadgeCheck, Star, FileText, ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/lib/app-shell";
import { SafetyNote } from "@/components/safety-note";
import { useAuth } from "@/lib/auth-context";
import { messagingService, avatarFor } from "@/lib/services";
import type { ApiMessage } from "@/lib/services";
import { uploadImageToCloudinary, uploadVideoToCloudinary } from "@/lib/api";
import {
  consultationService, orderId, naira, ACTIVE_STATUSES, CLOSED_STATUSES,
  AGREEMENT_TERMS, professionalAgreementService, writeLocalAgreement,
  type ConsultationOrder, type RemittanceInfo,
} from "@/lib/consultation-service";

export const Route = createFileRoute("/service-clients")({
  head: () => ({ meta: [{ title: "Service Clients — Pharmacist Assistant" }] }),
  component: ServiceClientsPage,
});

type TabKey = "overview" | "requests" | "active" | "closed" | "earnings" | "agreement";

const TABS: { key: TabKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "requests", label: "Client Requests" },
  { key: "active", label: "Active Consultations" },
  { key: "closed", label: "Closed Consultations" },
  { key: "earnings", label: "Earnings Due" },
  { key: "agreement", label: "Agreement" },
];

function ServiceClientsPage() {
  const { user, isStudent, loading, authed } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { if (!loading && !authed) navigate({ to: "/login" }); }, [loading, authed, navigate]);

  if (loading) return <AppShell><div className="text-sm text-muted-foreground">Loading…</div></AppShell>;

  if (isStudent || (user && user.accountType !== "pharmacist")) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto mt-12 rounded-2xl bg-card border border-border p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-primary mx-auto" />
          <h1 className="text-xl font-semibold mt-3">Access restricted</h1>
          <p className="text-sm text-muted-foreground mt-2">
            This workspace is available to registered pharmacists only.
          </p>
          <Link to="/dashboard" className="inline-flex items-center gap-2 mt-5 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm">
            Back to dashboard <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </AppShell>
    );
  }

  return <Workspace />;
}

function Workspace() {
  const { user } = useAuth();
  const [tab, setTab] = useState<TabKey>("overview");
  const [orders, setOrders] = useState<ConsultationOrder[]>([]);
  const [remit, setRemit] = useState<RemittanceInfo | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [ordersUnavailable, setOrdersUnavailable] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState<number | null>(null);

  const load = async (silent = false) => {
    if (!user) return;
    if (!silent) setLoadingData(true);
    try {
      const list = await consultationService.listForPharmacist(user.userId);
      setOrders(list);
      setOrdersUnavailable(false);
    } catch {
      setOrders([]);
      setOrdersUnavailable(true);
    }
    try {
      setRemit(await consultationService.remittance(user.userId));
    } catch {
      setRemit(null);
    }
    setLoadingData(false);
  };

  useEffect(() => {
    load();
    const t = setInterval(() => load(true), 15000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.userId]);

  const activeOrders = useMemo(() => orders.filter((o) => ACTIVE_STATUSES.includes(o.status)), [orders]);
  const closedOrders = useMemo(() => orders.filter((o) => CLOSED_STATUSES.includes(o.status)), [orders]);
  const pendingPayments = useMemo(() => orders.filter((o) => o.status === "PAYMENT_SUBMITTED"), [orders]);
  const paidOrders = useMemo(() => orders.filter((o) => o.paid || (o.amountPaid ?? 0) > 0), [orders]);
  const freeOrders = useMemo(() => orders.filter((o) => !o.paid && (o.amountPaid ?? 0) === 0), [orders]);

  const openChat = (o: ConsultationOrder) => { setActiveOrderId(orderId(o)); setTab("active"); };

  const blocked = remit?.blockedFromPaidOrders === true;

  return (
    <AppShell>
      <div className="space-y-5">
        <header className="flex flex-wrap items-start gap-3 justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" /> Service Clients
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage real client consultation orders, payments, and platform remittance.
            </p>
          </div>
          <button
            onClick={() => load()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border bg-card text-sm hover:bg-secondary"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </header>

        {blocked && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive flex gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            Platform remittance is due. Please clear your remittance to continue receiving paid consultation orders.
          </div>
        )}

        <div className="flex gap-1 overflow-x-auto border-b border-border">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3 py-2 text-sm whitespace-nowrap border-b-2 -mb-px transition-colors ${
                tab === t.key ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
              {t.key === "requests" && activeOrders.length > 0 && (
                <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-primary-soft text-primary">{activeOrders.length}</span>
              )}
            </button>
          ))}
        </div>

        {loadingData ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> Loading consultation data…</div>
        ) : (
          <>
            {tab === "overview" && (
              <OverviewTab
                total={orders.length}
                active={activeOrders.length}
                pending={pendingPayments.length}
                closed={closedOrders.length}
                paid={paidOrders.length}
                free={freeOrders.length}
                remit={remit}
                unavailable={ordersUnavailable}
              />
            )}
            {tab === "requests" && (
              <RequestsTab orders={activeOrders} unavailable={ordersUnavailable} onOpen={openChat} />
            )}
            {tab === "active" && (
              <ActiveTab
                orders={activeOrders}
                activeOrderId={activeOrderId}
                setActiveOrderId={setActiveOrderId}
                blocked={blocked}
                onChanged={() => load(true)}
              />
            )}
            {tab === "closed" && <ClosedTab orders={closedOrders} />}
            {tab === "earnings" && <EarningsTab remit={remit} />}
            {tab === "agreement" && <AgreementTab />}
          </>
        )}
      </div>
    </AppShell>
  );
}

/* ---------------- Overview ---------------- */

function Stat({ label, value, icon: Icon }: { label: string; value: string | number; icon: any }) {
  return (
    <div className="rounded-xl bg-card border border-border p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><Icon className="w-4 h-4 text-primary" /> {label}</div>
      <div className="text-2xl font-semibold mt-1.5">{value}</div>
    </div>
  );
}

function OverviewTab({ total, active, pending, closed, paid, free, remit, unavailable }: {
  total: number; active: number; pending: number; closed: number; paid: number; free: number;
  remit: RemittanceInfo | null; unavailable: boolean;
}) {
  return (
    <div className="space-y-4">
      {unavailable && (
        <div className="rounded-lg border border-border bg-secondary/40 p-3 text-sm text-muted-foreground">
          Paid consultation tracking is being prepared. No earnings figures are shown until real consultation data is available.
        </div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <Stat label="Total consultation orders" value={total} icon={FileText} />
        <Stat label="Active consultations" value={active} icon={MessageSquare} />
        <Stat label="Pending payment confirmations" value={pending} icon={Wallet} />
        <Stat label="Closed consultations" value={closed} icon={CheckCircle2} />
        <Stat label="Paid consultations" value={paid} icon={BadgeCheck} />
        <Stat label="Free support chats" value={free} icon={Users} />
      </div>

      <div className="rounded-xl bg-card border border-border p-4 space-y-2">
        <h2 className="font-medium text-sm">Platform remittance status</h2>
        {remit ? (
          <div className="grid sm:grid-cols-2 gap-2 text-sm">
            <Row label="Uncleared paid consultations" value={remit.unclearedPaidConsultations ?? 0} />
            <Row label="Max allowed uncleared" value={remit.maxUnclearedPaidOrders ?? 3} />
            <Row label="Platform fee due" value={naira(remit.platformFeeDue)} />
            <Row label="Blocked from paid orders" value={remit.blockedFromPaidOrders ? "Yes" : "No"} />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Remittance tracking is not active yet.</p>
        )}
      </div>

      <SafetyNote>Pharmacon supports professional pharmacist guidance. It does not replace emergency care or in-person clinical examination.</SafetyNote>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border/60 py-1.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}

/* ---------------- Status helpers ---------------- */

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    FREE_ACTIVE: "bg-secondary text-secondary-foreground border-border",
    PAID_REQUIRED: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    PAYMENT_SUBMITTED: "bg-blue-500/10 text-blue-600 border-blue-500/30",
    PAYMENT_CONFIRMED: "bg-primary-soft text-primary border-primary/30",
    IN_PROGRESS: "bg-primary-soft text-primary border-primary/30",
    CLOSED: "bg-muted text-muted-foreground border-border",
    RATED: "bg-muted text-muted-foreground border-border",
  };
  return (
    <span className={`text-[11px] px-2 py-0.5 rounded-full border whitespace-nowrap ${map[status] ?? "bg-muted text-muted-foreground border-border"}`}>
      {String(status).replace(/_/g, " ")}
    </span>
  );
}

function PaidBadge({ o }: { o: ConsultationOrder }) {
  const isPaid = o.paid || (o.amountPaid ?? 0) > 0 || o.status === "PAID_REQUIRED";
  return (
    <span className={`text-[11px] px-2 py-0.5 rounded-full border whitespace-nowrap ${isPaid ? "bg-primary-soft text-primary border-primary/30" : "bg-secondary text-secondary-foreground border-border"}`}>
      {isPaid ? "Paid" : "Free"}
    </span>
  );
}

function OrderCard({ o, onOpen }: { o: ConsultationOrder; onOpen?: () => void }) {
  const name = o.clientName || "Client";
  return (
    <div className="rounded-xl bg-card border border-border p-4 flex flex-wrap gap-3 items-start">
      <img src={avatarFor(name, null)} alt="" className="w-10 h-10 rounded-full" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{name}</span>
          <PaidBadge o={o} />
          <StatusBadge status={o.status} />
        </div>
        <div className="text-xs text-muted-foreground mt-1 space-x-2">
          {o.clientPhone && <span>{o.clientPhone}</span>}
          {o.serviceType && <span>· {o.serviceType}</span>}
          {(o.amountPaid ?? 0) > 0 && <span>· Paid {naira(o.amountPaid)}</span>}
          <span>· Payment confirmed: {o.paymentConfirmed ? "true" : "false"}</span>
        </div>
        {o.updatedAt && <div className="text-[11px] text-muted-foreground mt-0.5">Last updated {new Date(o.updatedAt).toLocaleString()}</div>}
      </div>
      {onOpen && (
        <button onClick={onOpen} className="px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm inline-flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4" /> Open Chat
        </button>
      )}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl bg-card border border-border p-10 text-center text-sm text-muted-foreground">{text}</div>
  );
}

/* ---------------- Requests ---------------- */

function RequestsTab({ orders, unavailable, onOpen }: {
  orders: ConsultationOrder[]; unavailable: boolean; onOpen: (o: ConsultationOrder) => void;
}) {
  if (!orders.length) {
    return <EmptyState text={unavailable ? "Consultation orders are not available yet. No client consultation requests yet." : "No client consultation requests yet."} />;
  }
  return (
    <div className="space-y-3">
      {orders.map((o) => <OrderCard key={orderId(o)} o={o} onOpen={() => onOpen(o)} />)}
    </div>
  );
}

/* ---------------- Closed ---------------- */

function ClosedTab({ orders }: { orders: ConsultationOrder[] }) {
  if (!orders.length) return <EmptyState text="No closed consultations yet." />;
  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <div key={orderId(o)} className="rounded-xl bg-card border border-border p-4 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{o.clientName || "Client"}</span>
            <PaidBadge o={o} />
            <StatusBadge status={o.status} />
          </div>
          <div className="grid sm:grid-cols-2 gap-x-6 text-sm">
            <Row label="Service type" value={o.serviceType || "—"} />
            <Row label="Amount paid" value={(o.amountPaid ?? 0) > 0 ? naira(o.amountPaid) : "—"} />
            <Row label="Platform fee due" value={(o.platformFeeDue ?? 0) > 0 ? naira(o.platformFeeDue) : "—"} />
            <Row label="Closed" value={o.closedAt ? new Date(o.closedAt).toLocaleString() : "—"} />
            <Row label="Rating" value={o.rating ? <span className="inline-flex items-center gap-1">{o.rating} <Star className="w-3.5 h-3.5 text-amber-500" /></span> : "Not rated yet"} />
          </div>
          {o.review && <p className="text-sm text-muted-foreground italic">“{o.review}”</p>}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Earnings ---------------- */

function EarningsTab({ remit }: { remit: RemittanceInfo | null }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-secondary/40 p-3 text-sm">
        Clients currently pay pharmacists directly. Pharmacon tracks completed paid consultations and platform remittance due.
      </div>
      {remit ? (
        <>
          <div className="rounded-xl bg-card border border-border p-4 grid sm:grid-cols-2 gap-x-6 text-sm">
            <Row label="Paid consultations since last remittance" value={remit.paidConsultationsSinceLastRemittance ?? remit.unclearedPaidConsultations ?? 0} />
            <Row label="Total amount paid by clients" value={naira(remit.totalAmountPaid)} />
            <Row label="Platform fee due" value={naira(remit.platformFeeDue)} />
            <Row label="Max allowed uncleared paid consultations" value={remit.maxUnclearedPaidOrders ?? 3} />
            <Row label="Blocked from paid orders" value={remit.blockedFromPaidOrders ? "Yes" : "No"} />
          </div>
          {remit.blockedFromPaidOrders && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              You have reached the allowed unpaid consultation limit. Clear remittance to continue receiving paid consultation orders.
            </div>
          )}
        </>
      ) : (
        <EmptyState text="Remittance tracking is not active yet." />
      )}
    </div>
  );
}

/* ---------------- Agreement tab ---------------- */

function AgreementTab() {
  const { user, updateUser } = useAuth();
  const accepted = user?.professionalAgreementAccepted === true;
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);

  const accept = async () => {
    if (!user || !checked) return;
    setSaving(true);
    try {
      try { await professionalAgreementService.accept(user.userId); } catch {}
      writeLocalAgreement(user.userId);
      updateUser({ professionalAgreementAccepted: true });
      toast.success("Agreement accepted.");
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <div className={`rounded-lg border p-3 text-sm ${accepted ? "border-border bg-primary-soft/40" : "border-amber-500/40 bg-amber-500/10 text-amber-700"}`}>
        {accepted ? "You have accepted the Pharmacon Professional Service Terms." : "You have not yet accepted the Pharmacon Professional Service Terms."}
      </div>
      <ul className="rounded-xl bg-card border border-border divide-y divide-border text-sm">
        {AGREEMENT_TERMS.map((t) => (
          <li key={t} className="flex gap-2 p-3"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /><span>{t}</span></li>
        ))}
      </ul>
      {!accepted && (
        <div className="space-y-3">
          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-1" />
            <span>I have read and agree to the Pharmacon Professional Service Terms.</span>
          </label>
          <button onClick={accept} disabled={!checked || saving} className="px-4 py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
            {saving ? "Saving…" : "Accept and Continue"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Active consultations + chat ---------------- */

function ActiveTab({ orders, activeOrderId, setActiveOrderId, blocked, onChanged }: {
  orders: ConsultationOrder[];
  activeOrderId: number | null;
  setActiveOrderId: (n: number | null) => void;
  blocked: boolean;
  onChanged: () => void;
}) {
  if (!orders.length) return <EmptyState text="No active consultations yet." />;

  const active = orders.find((o) => orderId(o) === activeOrderId) ?? null;

  if (!active) {
    return (
      <div className="space-y-3">
        {orders.map((o) => <OrderCard key={orderId(o)} o={o} onOpen={() => setActiveOrderId(orderId(o))} />)}
      </div>
    );
  }

  return (
    <ConsultationRoom
      key={orderId(active)}
      initialOrder={active}
      blocked={blocked}
      onBack={() => setActiveOrderId(null)}
      onChanged={onChanged}
    />
  );
}

function ConsultationRoom({ initialOrder, blocked, onBack, onChanged }: {
  initialOrder: ConsultationOrder; blocked: boolean; onBack: () => void; onChanged: () => void;
}) {
  const { user } = useAuth();
  const [order, setOrder] = useState<ConsultationOrder>(initialOrder);
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modal, setModal] = useState<null | "request" | "confirm" | "close">(null);
  const endRef = useRef<HTMLDivElement>(null);
  const imgInput = useRef<HTMLInputElement>(null);
  const vidInput = useRef<HTMLInputElement>(null);

  const oid = orderId(order);
  const convId = order.conversationId;
  const clientId = order.clientId;

  const refreshOrder = async () => {
    try { setOrder(await consultationService.getOrder(oid)); } catch {}
  };

  const loadMessages = async () => {
    if (!user || !convId) return;
    try {
      const list = await messagingService.listMessages(convId, user.userId);
      if (Array.isArray(list)) setMessages(list);
    } catch {}
  };

  useEffect(() => {
    refreshOrder();
    loadMessages();
    const t = setInterval(loadMessages, 12000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [oid, convId, user?.userId]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);

  const send = async (content: string, attachmentUrl?: string, attachmentType?: string) => {
    if (!user || !convId || clientId == null) { toast.error("This consultation has no linked conversation yet."); return; }
    if (!content.trim() && !attachmentUrl) return;
    setSending(true);
    try {
      const msg = await messagingService.sendMessage({
        conversationId: convId,
        senderId: user.userId,
        receiverId: clientId,
        content: content.trim(),
        attachmentUrl: attachmentUrl ?? "",
        attachmentType: attachmentType ?? "",
      });
      setMessages((m) => [...m, msg ?? {
        id: Date.now(), conversationId: convId, senderId: user.userId,
        content: content.trim(), attachmentUrl, attachmentType,
      } as ApiMessage]);
      setText("");
    } catch (e: any) {
      toast.error(e?.message || "Could not send message");
    } finally { setSending(false); }
  };

  const onFile = async (file: File | undefined, kind: "image" | "video") => {
    if (!file) return;
    setUploading(true);
    try {
      const url = kind === "image" ? await uploadImageToCloudinary(file) : await uploadVideoToCloudinary(file);
      await send("", url, kind);
    } catch (e: any) {
      toast.error(e?.message || "Upload failed");
    } finally { setUploading(false); }
  };

  const canRequestPaid = !blocked && ["FREE_ACTIVE", "PAID_REQUIRED"].includes(order.status);

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-4">
      <div className="rounded-xl bg-card border border-border flex flex-col h-[70vh] min-h-[480px]">
        <div className="flex items-center gap-3 p-3 border-b border-border">
          <button onClick={onBack} className="p-1.5 rounded-md hover:bg-secondary"><ArrowLeft className="w-4 h-4" /></button>
          <img src={avatarFor(order.clientName || "Client", null)} alt="" className="w-9 h-9 rounded-full" />
          <div className="min-w-0">
            <div className="font-medium truncate">{order.clientName || "Client"}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-2">
              <StatusBadge status={order.status} /> <PaidBadge o={order} />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!convId && <div className="text-sm text-muted-foreground">No conversation is linked to this consultation order yet.</div>}
          {messages.map((m) => {
            const mine = m.senderId === user?.userId;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${mine ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                  {m.attachmentUrl && m.attachmentType?.startsWith("video") && (
                    <video src={m.attachmentUrl} controls className="rounded-lg max-w-full mb-1" />
                  )}
                  {m.attachmentUrl && !m.attachmentType?.startsWith("video") && (
                    <img src={m.attachmentUrl} alt="Attachment" className="rounded-lg max-w-full mb-1" />
                  )}
                  {m.content && <div className="whitespace-pre-wrap break-words">{m.content}</div>}
                  <div className={`text-[10px] mt-0.5 ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                    {m.time || (m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "")}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); send(text); }}
          className="p-3 border-t border-border flex items-center gap-2"
        >
          <input ref={imgInput} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0], "image")} />
          <input ref={vidInput} type="file" accept="video/*" hidden onChange={(e) => onFile(e.target.files?.[0], "video")} />
          <button type="button" onClick={() => imgInput.current?.click()} className="p-2 rounded-md hover:bg-secondary text-muted-foreground" aria-label="Attach image"><ImageIcon className="w-4 h-4" /></button>
          <button type="button" onClick={() => vidInput.current?.click()} className="p-2 rounded-md hover:bg-secondary text-muted-foreground" aria-label="Attach video"><Film className="w-4 h-4" /></button>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={uploading ? "Uploading attachment…" : "Type your professional reply…"}
            disabled={!convId || uploading}
            className="flex-1 px-3 py-2 rounded-md bg-secondary border border-transparent focus:bg-card focus:border-border outline-none text-sm"
          />
          <button disabled={sending || uploading || !convId} className="p-2 rounded-md bg-primary text-primary-foreground disabled:opacity-50" aria-label="Send">
            {sending || uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>

      <aside className="space-y-3">
        <div className="rounded-xl bg-card border border-border p-4 space-y-2">
          <h3 className="text-sm font-medium">Consultation tools</h3>
          <button
            onClick={() => setModal("request")}
            disabled={!canRequestPaid}
            className="w-full px-3 py-2 rounded-md border border-border text-sm hover:bg-secondary disabled:opacity-50"
          >
            Request Paid Consultation
          </button>
          <button
            onClick={() => setModal("confirm")}
            disabled={order.status !== "PAYMENT_SUBMITTED"}
            className="w-full px-3 py-2 rounded-md border border-border text-sm hover:bg-secondary disabled:opacity-50"
          >
            Confirm Payment
          </button>
          <button
            onClick={() => setModal("close")}
            className="w-full px-3 py-2 rounded-md border border-border text-sm hover:bg-secondary"
          >
            Close Consultation
          </button>
          {blocked && (
            <p className="text-[11px] text-destructive">
              Platform remittance is due. Paid consultation requests are disabled until it is cleared.
            </p>
          )}
        </div>

        {order.status === "PAYMENT_SUBMITTED" && (
          <div className="rounded-xl bg-card border border-border p-4 space-y-2 text-sm">
            <h3 className="font-medium">Payment submitted</h3>
            <Row label="Amount claimed paid" value={naira(order.amountPaid)} />
            {order.paymentNote && <Row label="Note" value={order.paymentNote} />}
            {order.paymentReference && <Row label="Reference" value={order.paymentReference} />}
            {order.paymentProofUrl && (
              <a href={order.paymentProofUrl} target="_blank" rel="noreferrer">
                <img src={order.paymentProofUrl} alt="Payment proof" className="rounded-lg border border-border mt-1" />
              </a>
            )}
            <p className="text-[11px] text-amber-600">Only confirm payment after you have received it.</p>
          </div>
        )}

        <SafetyNote>Pharmacon supports professional pharmacist guidance. It does not replace emergency care or in-person clinical examination.</SafetyNote>
      </aside>

      {modal === "request" && (
        <RequestPaymentModal
          onClose={() => setModal(null)}
          onSubmit={async (fee, reason) => {
            if (!user) return;
            try {
              await consultationService.requestPayment(oid, { actorUserId: user.userId, requestedFee: fee, reason });
              toast.success("Payment request sent.");
              await send("This consultation now requires payment before detailed professional advice can continue. Please follow the payment instruction and submit confirmation.");
              await refreshOrder();
              onChanged();
              setModal(null);
            } catch (e: any) { toast.error(e?.message || "Could not send payment request"); }
          }}
        />
      )}

      {modal === "confirm" && (
        <ConfirmModal
          title="Confirm payment"
          body="Only confirm payment after you have received it."
          confirmLabel="Confirm Payment"
          onClose={() => setModal(null)}
          onConfirm={async () => {
            if (!user) return;
            try {
              await consultationService.confirmPayment(oid, { actorUserId: user.userId });
              toast.success("Payment confirmed.");
              await refreshOrder();
              onChanged();
              setModal(null);
            } catch (e: any) { toast.error(e?.message || "Could not confirm payment"); }
          }}
        />
      )}

      {modal === "close" && (
        <ConfirmModal
          title="Close consultation"
          body="Close this consultation? The client will be asked to rate you."
          confirmLabel="Close Consultation"
          onClose={() => setModal(null)}
          onConfirm={async () => {
            if (!user) return;
            try {
              await consultationService.close(oid, { actorUserId: user.userId });
              toast.success("Consultation closed.");
              onChanged();
              setModal(null);
              onBack();
            } catch (e: any) { toast.error(e?.message || "Could not close consultation"); }
          }}
        />
      )}
    </div>
  );
}

/* ---------------- Modals ---------------- */

function ModalShell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-card border border-border p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-secondary"><X className="w-4 h-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function RequestPaymentModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (fee: number, reason: string) => Promise<void> }) {
  const [fee, setFee] = useState(500);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <ModalShell title="Request paid consultation" onClose={onClose}>
      <div className="space-y-3 text-sm">
        <div>
          <label className="text-xs text-muted-foreground">Reason for paid consultation</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="e.g. prescription interpretation and extended professional insight"
            className="w-full mt-1 px-3 py-2 rounded-md bg-secondary border border-transparent focus:bg-card focus:border-border outline-none text-sm"
          />
        </div>
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground">Suggested fee</div>
          {[
            { v: 500, hint: "Simple detailed advice" },
            { v: 1000, hint: "Deeper discussion, prescription interpretation, multiple symptoms, extended insight" },
          ].map((opt) => (
            <label key={opt.v} className={`flex items-start gap-2 rounded-md border p-2.5 cursor-pointer ${fee === opt.v ? "border-primary bg-primary-soft/40" : "border-border"}`}>
              <input type="radio" name="fee" checked={fee === opt.v} onChange={() => setFee(opt.v)} className="mt-1" />
              <span>
                <span className="font-medium">{naira(opt.v)}</span>
                <span className="block text-xs text-muted-foreground">{opt.hint}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="flex-1 px-3 py-2 rounded-md border border-border text-sm">Cancel</button>
          <button
            disabled={busy || !reason.trim()}
            onClick={async () => { setBusy(true); try { await onSubmit(fee, reason.trim()); } finally { setBusy(false); } }}
            className="flex-1 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm disabled:opacity-50"
          >
            {busy ? "Sending…" : "Send request"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function ConfirmModal({ title, body, confirmLabel, onClose, onConfirm }: {
  title: string; body: string; confirmLabel: string; onClose: () => void; onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <ModalShell title={title} onClose={onClose}>
      <p className="text-sm text-muted-foreground">{body}</p>
      <div className="flex gap-2">
        <button onClick={onClose} className="flex-1 px-3 py-2 rounded-md border border-border text-sm">Cancel</button>
        <button
          disabled={busy}
          onClick={async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); } }}
          className="flex-1 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm disabled:opacity-50"
        >
          {busy ? "Working…" : confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}
