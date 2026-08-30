import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Sparkles, History, Bookmark, Users, MessageSquare,
  FileText, Pill, AlertTriangle, Settings, LogOut, Search, Bell,
  Newspaper, ShieldCheck, Stethoscope, User, GraduationCap, MessagesSquare, Heart, Briefcase,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "./auth-context";
import { notificationService } from "./services";
import { useMessageAlertsPoller, useUnreadMessages } from "./message-alerts";

const commonNav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/ai", label: "Reference Assistant", icon: Sparkles },
  { to: "/feed", label: "Community Feed", icon: Newspaper },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/history", label: "Reference History", icon: History },
  { to: "/saved", label: "Saved Answers", icon: Bookmark },
  { to: "/drugs", label: "Drug Lookup", icon: Pill },
  { to: "/interactions", label: "Interaction Check", icon: AlertTriangle },
] as const;

const pharmacistNav = [
  { to: "/directory", label: "Pharmacist Directory", icon: Users },
  { to: "/service-clients", label: "Service Clients", icon: Briefcase },
  { to: "/documents", label: "Knowledge Base", icon: FileText },
] as const;

const studentNav = [
  { to: "/student-community", label: "Student Community", icon: GraduationCap },
  { to: "/student-chat", label: "Student Chat", icon: MessagesSquare },
  { to: "/mentors", label: "Find Mentors", icon: Heart },
  { to: "/directory", label: "Pharmacist Directory", icon: Users },
] as const;

const profileNav = [
  { to: "/profile", label: "My Profile", icon: User },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { signOut, user, isStudent, isPharmacist, loading } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  useEffect(() => { notificationService.unreadCount().then(setUnread); }, [path]);
  useMessageAlertsPoller();
  const unreadMsgs = useUnreadMessages();

  useEffect(() => {
    if (loading || !user) return;
    if (!isPharmacist) return;
    const approved = user.verified === true && (!user.verificationStatus || user.verificationStatus === "APPROVED");
    const exempt = path === "/pending-verification" || path === "/profile" || path === "/agreement";
    if (!approved && !exempt) {
      navigate({ to: "/pending-verification" });
      return;
    }
    if (approved && !user.professionalAgreementAccepted && !exempt) {
      navigate({ to: "/agreement" });
    }
  }, [loading, user, isPharmacist, path, navigate]);


  const nav = [
    ...commonNav,
    ...(isStudent ? studentNav : pharmacistNav),
    ...profileNav,
    ...(!isStudent && user?.role === "Admin" ? [{ to: "/admin", label: "Admin", icon: Settings } as const] : []),
  ];

  const displayName = user?.name ?? "Guest";
  const displayAvatar = user?.avatar ?? "https://i.pravatar.cc/200?u=guest";
  const roleLabel = isStudent ? "Pharmacy Student" : (user?.role ?? "Pharmacist");

  return (
    <div className="min-h-screen flex w-full bg-secondary/40">
      <aside className="hidden md:flex w-64 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border sticky top-0 h-screen">
        <Link to="/dashboard" className="flex items-center gap-2 px-5 h-16 border-b border-sidebar-border">
          <div className="w-9 h-9 rounded-lg bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold leading-tight">Pharmacist</div>
            <div className="text-xs text-sidebar-foreground/70 leading-tight">Assistant</div>
          </div>
        </Link>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {nav.map((n) => {
            const active = path === n.to || path.startsWith(n.to + "/");
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              >
                <n.icon className="w-4 h-4" />
                <span className="flex-1">{n.label}</span>
                {(n.to === "/messages" || n.to === "/service-clients") && unreadMsgs > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold flex items-center justify-center">{unreadMsgs}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <button
            onClick={() => { signOut(); navigate({ to: "/" }); }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 sticky top-0 z-20 bg-card/80 backdrop-blur border-b border-border flex items-center px-4 md:px-6 gap-3">
          <div className="md:hidden font-semibold text-foreground flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-primary" /> Pharmacist Assistant
          </div>
          <div className="hidden md:flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="Search drugs, posts, pharmacists…"
                className="w-full pl-9 pr-3 py-2 rounded-md bg-secondary border border-transparent focus:bg-card focus:border-border outline-none text-sm"
              />
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link to="/notifications" className="relative p-2 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground" aria-label="Notifications">
              <Bell className="w-5 h-5" />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold flex items-center justify-center">
                  {unread}
                </span>
              )}
            </Link>
            <Link to="/profile" className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-secondary">
              <img src={displayAvatar} alt="" className="w-8 h-8 rounded-full" />
              <div className="hidden sm:block text-sm leading-tight">
                <div className="font-medium">{displayName}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  {isStudent ? <><GraduationCap className="w-3 h-3 text-primary" /> {roleLabel}</> : <><ShieldCheck className="w-3 h-3 text-primary" /> {roleLabel}</>}
                </div>
              </div>
            </Link>
          </div>
        </header>

        <nav className="md:hidden flex overflow-x-auto gap-1 px-2 py-2 bg-card border-b border-border">
          {nav.slice(0, 9).map((n) => {
            const active = path === n.to;
            return (
              <Link key={n.to} to={n.to} className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap ${active ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                <n.icon className="w-3.5 h-3.5" /> {n.label}
                {n.to === "/messages" && unreadMsgs > 0 && (
                  <span className="ml-1 min-w-[16px] h-[16px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold flex items-center justify-center">{unreadMsgs}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">{children}</main>

        <footer className="border-t border-border p-4 text-xs text-muted-foreground text-center">
          Pharmacist Assistant provides reference support only. It does not diagnose, prescribe, or replace professional clinical judgement.
        </footer>
      </div>
    </div>
  );
}
