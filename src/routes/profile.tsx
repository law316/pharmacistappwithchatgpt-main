import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { profileService, uploadService, avatarFor } from "@/lib/services";
import { useAuth } from "@/lib/auth-context";
import { ShieldCheck, Camera, Loader2, Eye, EyeOff, Briefcase, ArrowRight, Bell, Mail, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "My Profile — Pharmacist Assistant" }] }),
  component: MyProfile,
});

function MyProfile() {
  const { user, authed, loading: authLoading, updateUser } = useAuth();
  const navigate = useNavigate();
  const [avatarUrl, setAvatarUrl] = useState<string>(user?.avatarUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    fullName: user?.name ?? "",
    professionalTitle: user?.professionalTitle ?? "",
    bio: user?.bio ?? "",
    city: user?.city ?? "",
    country: user?.country ?? "",
    organization: user?.organization ?? "",
    specializations: user?.specializations ?? "",
    professionalLinks: "",
  });
  const [privacy, setPrivacy] = useState({
    publicProfile: true, showInDirectory: true, allowMessages: true, showOrganization: true,
  });

  useEffect(() => { if (!authLoading && !authed) navigate({ to: "/login" }); }, [authLoading, authed, navigate]);

  useEffect(() => {
    if (!user) return;
    profileService.getMe(user.userId).then((p) => {
      setForm({
        fullName: p.fullName ?? user.name,
        professionalTitle: p.professionalTitle ?? "",
        bio: p.bio ?? "",
        city: p.city ?? "",
        country: p.country ?? "",
        organization: p.organization ?? "",
        specializations: p.specializations ?? "",
        professionalLinks: "",
      });
      setAvatarUrl(p.avatarUrl ?? "");
    }).catch(() => {});
  }, [user?.userId]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof typeof form) => (v: string) => { setForm((f) => ({ ...f, [k]: v })); setSaved(false); };
  const togglePrivacy = (k: keyof typeof privacy) => () => { setPrivacy((p) => ({ ...p, [k]: !p[k] })); setSaved(false); };

  const onPickFile = () => fileRef.current?.click();
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadService.uploadImageToCloudinary(file);
      setAvatarUrl(url);
      await profileService.updateMe(user.userId, { avatarUrl: url });
      updateUser({ avatarUrl: url });
    } catch (err: any) {
      setError(err?.message || "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      await profileService.updateMe(user.userId, { ...form, avatarUrl, ...privacy });
      updateUser({
        name: form.fullName,
        professionalTitle: form.professionalTitle,
        bio: form.bio,
        city: form.city,
        country: form.country,
        organization: form.organization,
        specializations: form.specializations,
        avatarUrl,
      });
      setSaved(true);
    } catch (err: any) {
      setError(err?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const displayAvatar = avatarFor(form.fullName || user?.name, avatarUrl);

  return (
    <AppShell>
      <div className="max-w-3xl space-y-5">
        <h1 className="text-2xl font-semibold">My Profile</h1>

        {user?.accountType === "pharmacist" && (
          <div className="rounded-xl border border-primary/20 bg-primary-soft/40 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary text-primary-foreground flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm">Service Clients</div>
              <div className="text-xs text-muted-foreground">Enter your professional client-service workspace.</div>
            </div>
            <Link to="/service-clients" className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground flex items-center gap-1 whitespace-nowrap">
              Open <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        <form onSubmit={submit} className="rounded-xl bg-card border border-border p-5 space-y-5">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img src={displayAvatar} alt="" className="w-20 h-20 rounded-full object-cover ring-2 ring-border" />
              <button type="button" onClick={onPickFile} disabled={uploading}
                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary text-primary-foreground shadow disabled:opacity-60"
                aria-label="Change profile photo">
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
            </div>
            <div>
              <div className="text-sm font-medium flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-primary" /> {user?.verified ? "Verified" : "Profile"}
              </div>
              <button type="button" onClick={onPickFile} className="text-xs text-primary hover:underline mt-0.5">
                {uploading ? "Uploading…" : "Upload new photo"}
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <Input label="Full name" value={form.fullName} onChange={set("fullName")} />
            <Input label="Professional title" value={form.professionalTitle} onChange={set("professionalTitle")} />
            <Input label="Organization" value={form.organization} onChange={set("organization")} />
            <Input label="City" value={form.city} onChange={set("city")} />
            <Input label="Country" value={form.country} onChange={set("country")} />
            <Input label="Specializations (comma separated)" value={form.specializations} onChange={set("specializations")} />
            <Input label="Professional links" value={form.professionalLinks} onChange={set("professionalLinks")} />
          </div>

          <label className="block text-sm">
            <span className="font-medium">Bio</span>
            <textarea value={form.bio} onChange={(e) => set("bio")(e.target.value)} rows={4}
              className="mt-1 w-full px-3 py-2 rounded-md bg-secondary border border-border outline-none" />
          </label>

          <fieldset className="text-sm rounded-lg border border-border p-4 space-y-3">
            <legend className="px-1 font-medium flex items-center gap-1.5">
              {privacy.publicProfile ? <Eye className="w-4 h-4 text-primary" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}
              Privacy &amp; visibility
            </legend>
            <Toggle label="Public profile" checked={privacy.publicProfile} onChange={togglePrivacy("publicProfile")} />
            <Toggle label="Show me in the directory" checked={privacy.showInDirectory} onChange={togglePrivacy("showInDirectory")} />
            <Toggle label="Allow direct messages" checked={privacy.allowMessages} onChange={togglePrivacy("allowMessages")} />
            <Toggle label="Show organization publicly" checked={privacy.showOrganization} onChange={togglePrivacy("showOrganization")} />
          </fieldset>

          <MessageAlertsSection email={user?.email ?? ""} />


          {error && <div className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-md p-2">{error}</div>}
          <div className="flex items-center gap-3">
            <button disabled={saving} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm disabled:opacity-60">
              {saving ? "Saving…" : "Save changes"}
            </button>
            {saved && <span className="text-xs text-success">Profile updated</span>}
          </div>
        </form>
      </div>
    </AppShell>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="font-medium">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full px-3 py-2 rounded-md bg-secondary border border-border outline-none" />
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-start justify-between gap-4 cursor-pointer">
      <span className="block font-medium">{label}</span>
      <button type="button" onClick={onChange} aria-pressed={checked}
        className={`relative shrink-0 mt-1 w-10 h-6 rounded-full transition-colors ${checked ? "bg-primary" : "bg-muted"}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-card shadow transition-all ${checked ? "left-[18px]" : "left-0.5"}`} />
      </button>
    </label>
  );
}

const WA_KEY = "pa_whatsapp_number";

function MessageAlertsSection({ email }: { email: string }) {
  const [phone, setPhone] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem(WA_KEY) ?? "";
  });
  const [savedPhone, setSavedPhone] = useState(false);

  const onSavePhone = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = phone.trim();
    try {
      if (trimmed) localStorage.setItem(WA_KEY, trimmed);
      else localStorage.removeItem(WA_KEY);
      setSavedPhone(true);
      setTimeout(() => setSavedPhone(false), 1800);
    } catch {}
  };

  return (
    <fieldset className="text-sm rounded-lg border border-border p-4 space-y-3">
      <legend className="px-1 font-medium flex items-center gap-1.5">
        <Bell className="w-4 h-4 text-primary" /> Message alerts
      </legend>
      <p className="text-xs text-muted-foreground">
        Get notified when a client sends you a message. Sound and browser alerts are configured in the Messages page.
      </p>

      <button
        type="button"
        onClick={async () => {
          try {
            if (typeof Notification === "undefined") return;
            const perm = await Notification.requestPermission();
            if (perm === "granted") localStorage.setItem("alerts_browser", "1");
          } catch {}
        }}
        className="px-3 py-2 rounded-md border border-border text-xs font-medium hover:bg-secondary"
      >
        Enable browser notifications
      </button>


      <div className="rounded-md border border-border bg-secondary/40 p-3 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2 min-w-0">
            <Mail className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="font-medium">Email message alerts</div>
              <div className="text-xs text-muted-foreground truncate">
                {email ? <>Sent to <span className="text-foreground">{email}</span></> : "Add an email on your profile to receive alerts"}
              </div>
            </div>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-success/15 text-success border border-success/30 whitespace-nowrap">
            Enabled
          </span>
        </div>
        <div className="text-[11px] text-muted-foreground">
          Delivery is handled by the backend when configured.
        </div>
      </div>

      <div className="rounded-md border border-border bg-secondary/40 p-3 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2 min-w-0">
            <MessageCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="font-medium">WhatsApp alerts</div>
              <div className="text-xs text-muted-foreground">
                {phone ? <>Will be sent to <span className="text-foreground">{phone}</span></> : "Add your WhatsApp number to receive future WhatsApp message alerts."}
              </div>
            </div>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border whitespace-nowrap">
            Coming soon
          </span>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="tel"
            inputMode="tel"
            placeholder="+234 800 000 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="flex-1 px-3 py-2 rounded-md bg-card border border-border outline-none text-sm"
          />
          <button
            type="button"
            onClick={onSavePhone}
            className="px-3 py-2 rounded-md bg-secondary border border-border text-xs font-medium hover:bg-secondary/70"
          >
            Save number
          </button>
        </div>
        {savedPhone && <div className="text-[11px] text-success">Saved on this device.</div>}
        <div className="text-[11px] text-muted-foreground">
          WhatsApp delivery activates automatically once the provider integration is connected.
        </div>
      </div>
    </fieldset>
  );
}

