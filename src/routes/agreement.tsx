import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldCheck, Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
  AGREEMENT_TERMS, professionalAgreementService, writeLocalAgreement,
} from "@/lib/consultation-service";
import { AuthLayout } from "./login";

export const Route = createFileRoute("/agreement")({
  head: () => ({ meta: [{ title: "Professional Service Agreement — Pharmacon" }] }),
  component: AgreementPage,
});

function AgreementPage() {
  const { user, loading, isPharmacist, updateUser } = useAuth();
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate({ to: "/login" }); return; }
    if (!isPharmacist) { navigate({ to: "/dashboard" }); return; }
    if (user.professionalAgreementAccepted) navigate({ to: "/dashboard" });
  }, [loading, user, isPharmacist, navigate]);

  if (loading || !user) {
    return (
      <AuthLayout title="Professional Service Agreement" subtitle="Loading your account…">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" /> Please wait…
        </div>
      </AuthLayout>
    );
  }

  const accept = async () => {
    if (!checked) return;
    setSaving(true);
    try {
      try { await professionalAgreementService.accept(user.userId); } catch { /* backend field may not exist yet */ }
      writeLocalAgreement(user.userId);
      updateUser({ professionalAgreementAccepted: true });
      toast.success("Agreement accepted.");
      navigate({ to: "/dashboard" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthLayout
      title="Professional Service Agreement"
      subtitle="Please review and accept before using your pharmacist dashboard"
    >
      <div className="space-y-4">
        <div className="rounded-md border border-border bg-primary-soft/40 p-3 text-sm flex gap-2">
          <ShieldCheck className="w-4 h-4 text-primary mt-0.5 shrink-0" />
          <span>Your pharmacist account is approved. These Pharmacon Professional Service Terms govern how you support clients on the platform.</span>
        </div>

        <ul className="rounded-md border border-border divide-y divide-border text-sm">
          {AGREEMENT_TERMS.map((t) => (
            <li key={t} className="flex gap-2 p-3">
              <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <span>{t}</span>
            </li>
          ))}
        </ul>

        <label className="flex items-start gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-1 accent-[hsl(var(--primary))]"
          />
          <span>I have read and agree to the Pharmacon Professional Service Terms.</span>
        </label>

        <button
          onClick={accept}
          disabled={!checked || saving}
          className="w-full py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Accept and Continue"}
        </button>
      </div>
    </AuthLayout>
  );
}
