import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { AuthLayout, Field, SelectField } from "./login";
import { useAuth, type AccountType } from "@/lib/auth-context";
import { authService } from "@/lib/services";
import { uploadImageToCloudinary } from "@/lib/api";
import { STUDENT_INTERESTS, STUDENT_LEVELS } from "@/lib/mock-data";
import { GraduationCap, Stethoscope, Camera, Loader2 } from "lucide-react";


export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account — Pharmacist Assistant" }] }),
  component: RegisterPage,
});

const PHARMACIST_ROLES = ["Pharmacist", "Pharmacy Technician", "Clinical Pharmacist", "Hospital Pharmacist", "Community Pharmacist", "Industrial Pharmacist", "Admin"];
const PRACTICE_AREAS = ["Community pharmacy", "Hospital pharmacy", "Clinical pharmacy", "Industrial pharmacy", "Academic/research", "Public health"];

function RegisterPage() {
  const [accountType, setAccountType] = useState<AccountType | null>(null);
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [form, setForm] = useState({
    fullName: "", email: "", password: "", confirm: "",
    country: "", city: "", phone: "",
    organization: "", role: PHARMACIST_ROLES[0], years: "0", license: "", area: PRACTICE_AREAS[0],
    school: "", level: STUDENT_LEVELS[0], interest: STUDENT_INTERESTS[0], graduationYear: "",
  });
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const [error, setError] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);

  const onPhoto = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Please upload a clear photo image file."); return; }
    setPhotoUploading(true);
    setError(null);
    try {
      const url = await uploadImageToCloudinary(file);
      setPhotoUrl(url);
    } catch {
      setError("Photo upload failed. Please try again.");
    } finally {
      setPhotoUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError("Passwords do not match"); return; }
    if (!accountType) return;
    if (accountType === "pharmacist") {
      if (!form.phone.trim()) { setError("Phone number is required"); return; }
      if (!photoUrl) { setError("A clear face photo is required to complete pharmacist registration."); return; }
    }
    setLoading(true);
    setError(null);
    try {
      const res = await authService.register({ ...form, accountType, ...(photoUrl ? { avatarUrl: photoUrl } : {}) });

      signIn({
        userId: res.userId,
        name: res.fullName ?? form.fullName,
        email: res.email ?? form.email,
        accountType: (res.accountType as AccountType) ?? accountType,
        avatarUrl: res.avatarUrl ?? photoUrl ?? null,
        country: res.country ?? form.country,
        city: res.city ?? form.city,
        phone: (res as any).phone ?? form.phone,
        area: (res as any).area ?? form.area,
        organization: res.organization ?? form.organization,
        role: res.role ?? form.role,
        yearsExperience: Number(form.years) || 0,
        school: res.school ?? form.school,
        level: res.level ?? form.level,
        interest: res.interest ?? form.interest,
        verified: res.verified ?? false,
        verificationStatus: (res as any).verificationStatus,
        pcnLicenseNumber: (res as any).pcnLicenseNumber ?? form.license,
        pcnProfileUrl: (res as any).pcnProfileUrl,
      });
      if (accountType === "pharmacist" && (res.verified !== true || ((res as any).verificationStatus && (res as any).verificationStatus !== "APPROVED"))) {
        navigate({ to: "/pending-verification" });
      } else {
        navigate({ to: "/dashboard" });
      }
    } catch (err: any) {
      setError(err?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  if (!accountType) {
    return (
      <AuthLayout title="Create your account" subtitle="Choose your account type">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button onClick={() => setAccountType("pharmacist")} className="text-left rounded-xl border border-border p-4 hover:border-primary hover:bg-primary-soft transition">
            <Stethoscope className="w-6 h-6 text-primary mb-2" />
            <div className="font-medium">Practicing Pharmacist</div>
            <div className="text-xs text-muted-foreground mt-1">Pharmacy professional or technician.</div>
          </button>
          <button onClick={() => setAccountType("student")} className="text-left rounded-xl border border-border p-4 hover:border-primary hover:bg-primary-soft transition">
            <GraduationCap className="w-6 h-6 text-primary mb-2" />
            <div className="font-medium">Pharmacy Student</div>
            <div className="text-xs text-muted-foreground mt-1">Learning, mentorship, and student community.</div>
          </button>
        </div>
        <div className="mt-5 text-sm text-muted-foreground text-center">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={accountType === "student" ? "Student account" : "Pharmacist account"} subtitle="Tell us a bit about yourself">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2"><Field label="Full name" value={form.fullName} onChange={set("fullName")} required /></div>
        <Field label="Email" type="email" value={form.email} onChange={set("email")} required />
        <Field label="Country" value={form.country} onChange={set("country")} placeholder="Nigeria, Ghana…" />
        <Field label="Password" type="password" value={form.password} onChange={set("password")} required />
        <Field label="Confirm password" type="password" value={form.confirm} onChange={set("confirm")} required />
        <Field label="City / State" value={form.city} onChange={set("city")} />

        {accountType === "pharmacist" ? (
          <>
            <Field label="Phone number" type="tel" value={form.phone} onChange={set("phone")} placeholder="+234…" required />
            <Field label="Pharmacy / Organization" value={form.organization} onChange={set("organization")} />
            <SelectField label="Role" value={form.role} onChange={set("role")} options={PHARMACIST_ROLES} />
            <Field label="Years of experience" type="number" value={form.years} onChange={set("years")} />
            <SelectField label="Area of practice" value={form.area} onChange={set("area")} options={PRACTICE_AREAS} />
            <div className="md:col-span-2">
              <Field label="PCN registration number / licence number (optional)" value={form.license} onChange={set("license")} placeholder="e.g. PCN/12345" />
              <p className="text-xs text-muted-foreground mt-1">If you know your PCN registration number, enter it here. If not, admin can still verify you using your name and phone number.</p>
            </div>
            <div className="md:col-span-2 rounded-lg border border-border p-3 space-y-2">
              <div className="text-sm font-medium flex items-center gap-1.5"><Camera className="w-4 h-4 text-primary" /> Profile photo (required)</div>
              <p className="text-xs text-muted-foreground">
                Please upload a clear photo of your face. This is required for pharmacist verification and client trust.
                Clients see your photo before starting a consultation.
              </p>
              <div className="flex items-center gap-3">
                {photoUrl ? (
                  <img src={photoUrl} alt="Your profile" className="w-16 h-16 rounded-full object-cover border border-border" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-secondary border border-border flex items-center justify-center text-muted-foreground">
                    <Camera className="w-5 h-5" />
                  </div>
                )}
                <input ref={photoInput} type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
                <button type="button" onClick={() => photoInput.current?.click()} disabled={photoUploading}
                  className="px-3 py-2 rounded-md border border-border text-sm inline-flex items-center gap-1.5 disabled:opacity-60">
                  {photoUploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</> : photoUrl ? "Change photo" : "Upload photo"}
                </button>
              </div>
            </div>
          </>

        ) : (
          <>
            <Field label="School / University" value={form.school} onChange={set("school")} />
            <SelectField label="Level / year of study" value={form.level} onChange={set("level")} options={STUDENT_LEVELS} />
            <SelectField label="Pharmacy interest" value={form.interest} onChange={set("interest")} options={STUDENT_INTERESTS} />
            <Field label="Expected graduation year (optional)" type="number" value={form.graduationYear} onChange={set("graduationYear")} />
          </>
        )}

        {error && <div className="md:col-span-2 text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-md p-2">{error}</div>}
        <div className="md:col-span-2 flex gap-2">
          <button type="button" onClick={() => setAccountType(null)} className="px-4 py-2.5 rounded-md border border-border text-sm">Back</button>
          <button disabled={loading} className="flex-1 py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-60">
            {loading ? "Creating…" : "Create account"}
          </button>
        </div>
        <div className="md:col-span-2 text-sm text-muted-foreground text-center">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </div>
      </form>
    </AuthLayout>
  );
}
