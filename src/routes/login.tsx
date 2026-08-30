import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Stethoscope } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { authService } from "@/lib/services";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — Pharmacist Assistant" }, { name: "description", content: "Sign in to Pharmacist Assistant." }] }),
  component: LoginPage,
});

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState<string | null>(null);
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authService.login(email, password);
      const accountType = ((res.accountType as any) ?? "pharmacist") as "pharmacist" | "student";
      signIn({
        userId: res.userId,
        name: res.fullName,
        email: res.email,
        accountType,
        avatarUrl: res.avatarUrl ?? null,
        country: res.country,
        city: res.city,
        phone: (res as any).phone,
        area: (res as any).area,
        organization: res.organization,
        role: res.role,
        school: res.school,
        level: res.level,
        interest: res.interest,
        verified: res.verified,
        verificationStatus: (res as any).verificationStatus,
        pcnLicenseNumber: (res as any).pcnLicenseNumber,
        pcnProfileUrl: (res as any).pcnProfileUrl,
      });
      const approved = res.verified === true && (!(res as any).verificationStatus || (res as any).verificationStatus === "APPROVED");
      if (accountType === "pharmacist" && !approved) {
        navigate({ to: "/pending-verification" });
      } else {
        navigate({ to: "/dashboard" });
      }
    } catch (err: any) {
      setError(err?.message || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your pharmacist account">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@pharmacy.org" required />
        <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" required />
        {error && <div className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-md p-2">{error}</div>}
        <div className="flex justify-between text-sm">
          <Link to="/forgot-password" className="text-primary hover:underline">Forgot password?</Link>
        </div>
        <button disabled={loading} className="w-full py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-60">
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <div className="text-sm text-muted-foreground text-center">
          New here? <Link to="/register" className="text-primary hover:underline">Create an account</Link>
        </div>
      </form>
    </AuthLayout>
  );
}

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 gradient-soft">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 justify-center mb-6">
          <div className="w-10 h-10 rounded-lg gradient-hero text-primary-foreground flex items-center justify-center">
            <Stethoscope className="w-5 h-5" />
          </div>
          <span className="font-semibold text-foreground">Pharmacist Assistant</span>
        </Link>
        <div className="rounded-2xl bg-card border border-border shadow-sm p-6 md:p-8">
          <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1 mb-6">{subtitle}</p>
          {children}
        </div>
        <p className="mt-6 text-xs text-muted-foreground text-center">
          Reference support only. Pharmacist Assistant does not diagnose or prescribe.
        </p>
      </div>
    </div>
  );
}

export function Field({ label, type = "text", value, onChange, placeholder, required }: {
  label: string; type?: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full px-3 py-2 rounded-md bg-card border border-border focus:border-primary outline-none text-sm"
      />
    </label>
  );
}

export function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-card border border-border focus:border-primary outline-none text-sm">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
