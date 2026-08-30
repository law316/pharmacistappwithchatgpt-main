import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { avatarFor } from "./api";

export type AccountType = "pharmacist" | "student";

export interface CurrentUser {
  id: string;          // string form of userId for compatibility
  userId: number;      // backend numeric id
  name: string;
  email: string;
  accountType: AccountType;
  avatar: string;      // resolved (avatarUrl || initials fallback)
  avatarUrl?: string | null;
  // pharmacist
  organization?: string;
  role?: string;
  yearsExperience?: number;
  professionalTitle?: string;
  // student
  school?: string;
  level?: string;
  interest?: string;
  // common
  country?: string;
  city?: string;
  phone?: string;
  area?: string;
  bio?: string;
  specializations?: string;
  verified?: boolean;
  verificationStatus?: "PENDING" | "APPROVED" | "REJECTED" | "MANUAL_CHECK_REQUIRED" | string;
  pcnLicenseNumber?: string;
  pcnProfileUrl?: string;
  professionalAgreementAccepted?: boolean;
}


type Ctx = {
  authed: boolean;
  loading: boolean;
  user: CurrentUser | null;
  isStudent: boolean;
  isPharmacist: boolean;
  signIn: (user: Partial<CurrentUser> & { userId: number }) => void;
  signOut: () => void;
  updateUser: (patch: Partial<CurrentUser>) => void;
};

const AuthCtx = createContext<Ctx>({
  authed: false, loading: true, user: null, isStudent: false, isPharmacist: false,
  signIn: () => {}, signOut: () => {}, updateUser: () => {},
});

const KEY = "pa_auth";
const USER_KEY = "pa_user";

function normalize(u: Partial<CurrentUser> & { userId: number }): CurrentUser {
  const accountType = (u.accountType as AccountType) ?? "pharmacist";
  const name = u.name ?? "User";
  return {
    id: String(u.userId),
    userId: u.userId,
    name,
    email: u.email ?? "",
    accountType,
    avatar: avatarFor(name, u.avatarUrl ?? u.avatar),
    avatarUrl: u.avatarUrl ?? null,
    organization: u.organization,
    role: u.role,
    yearsExperience: u.yearsExperience,
    professionalTitle: u.professionalTitle,
    school: u.school,
    level: u.level,
    interest: u.interest,
    country: u.country,
    city: u.city,
    phone: u.phone,
    area: u.area,
    bio: u.bio,
    specializations: u.specializations,
    verified: u.verified,
    verificationStatus: u.verificationStatus,
    pcnLicenseNumber: u.pcnLicenseNumber,
    pcnProfileUrl: u.pcnProfileUrl,
    professionalAgreementAccepted:
      u.professionalAgreementAccepted === true ||
      (typeof window !== "undefined" &&
        localStorage.getItem(`pharmacon_professional_agreement_accepted_${u.userId}`) === "1"),
  };

}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const ok = localStorage.getItem(KEY) === "1";
      if (ok) {
        try {
          const raw = localStorage.getItem(USER_KEY);
          if (raw) { setUser(JSON.parse(raw)); setAuthed(true); }
        } catch {}
      }
      setLoading(false);
    }
  }, []);

  const signIn = (data: Partial<CurrentUser> & { userId: number }) => {
    const next = normalize(data);
    localStorage.setItem(KEY, "1");
    localStorage.setItem(USER_KEY, JSON.stringify(next));
    setAuthed(true);
    setUser(next);
  };
  const signOut = () => {
    localStorage.removeItem(KEY);
    localStorage.removeItem(USER_KEY);
    try {
      localStorage.removeItem("activeReferenceConversationId");
      localStorage.removeItem("activePrivateConversationId");
      localStorage.removeItem("alerts_last_seen");
    } catch {}
    setAuthed(false);
    setUser(null);
  };
  const updateUser = (patch: Partial<CurrentUser>) => {
    setUser((u) => {
      if (!u) return u;
      const merged = { ...u, ...patch };
      if (patch.avatarUrl !== undefined || patch.name) {
        merged.avatar = avatarFor(merged.name, merged.avatarUrl ?? null);
      }
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      return merged;
    });
  };

  return (
    <AuthCtx.Provider
      value={{
        authed, loading, user,
        isStudent: user?.accountType === "student",
        isPharmacist: user?.accountType !== "student",
        signIn, signOut, updateUser,
      }}
    >
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
