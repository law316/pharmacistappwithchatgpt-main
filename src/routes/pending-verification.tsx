import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ShieldCheck, LogOut, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { AuthLayout } from "./login";

export const Route = createFileRoute("/pending-verification")({
  head: () => ({ meta: [{ title: "Pending Verification — Pharmacist Assistant" }] }),
  component: PendingVerificationPage,
});

function PendingVerificationPage() {
  const { user, loading, signOut, isPharmacist } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate({ to: "/login" }); return; }
    const approved = user.verified === true && (!user.verificationStatus || user.verificationStatus === "APPROVED");
    if (isPharmacist && approved) navigate({ to: "/dashboard" });
    if (!isPharmacist) navigate({ to: "/dashboard" });
  }, [loading, user, isPharmacist, navigate]);

  if (loading || !user) {
    return (
      <AuthLayout title="Pending Verification" subtitle="Loading your account…">
        <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> Please wait…</div>
      </AuthLayout>
    );
  }

  const status = user.verificationStatus ?? (user.verified ? "APPROVED" : "PENDING");
  const rejected = String(status).toUpperCase() === "REJECTED";

  return (
    <AuthLayout title={rejected ? "Verification Rejected" : "Pending Verification"} subtitle={rejected ? "Your PCN details could not be verified" : "Awaiting admin review of your pharmacist account"}>
      <div className="space-y-4">
        <div className="rounded-md border border-border bg-primary-soft/40 p-3 text-sm text-foreground">
          Your pharmacist account has been submitted for verification. Admin will check your PCN licence status using your name, phone number, and registration number if provided.
        </div>

        <div className="rounded-md border border-border p-3 text-sm space-y-1.5">
          <Row label="Full name" value={user.name} />
          <Row label="Email" value={user.email} />
          <Row label="Phone" value={user.phone || "—"} />
          <Row label="City" value={user.city || "—"} />
          <Row label="Practice area" value={user.area || "—"} />
          <Row label="PCN registration number" value={user.pcnLicenseNumber || "Not provided"} />
          <Row label="Verification status" value={
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${rejected ? "bg-destructive/10 text-destructive" : "bg-primary-soft text-primary"}`}>
              <ShieldCheck className="w-3 h-3" /> {String(status).toUpperCase()}
            </span>
          } />
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/profile" className="flex-1 text-center px-4 py-2.5 rounded-md border border-border text-sm hover:bg-secondary">Update submitted details</Link>
          <button
            onClick={() => { signOut(); navigate({ to: "/login" }); }}
            className="flex-1 px-4 py-2.5 rounded-md bg-secondary text-sm inline-flex items-center justify-center gap-1"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right break-all">{value}</span>
    </div>
  );
}
