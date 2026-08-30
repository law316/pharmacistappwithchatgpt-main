// Real API client for Pharmacist Assistant backend.
export const API_BASE_URL = "https://pharmassist-rolling-mountain-7780.fly.dev";

export const CLOUDINARY = {
  cloudName: "dsgahcbvh",
  uploadPreset: "pharm assist",
  uploadUrl: "https://api.cloudinary.com/v1_1/dsgahcbvh/image/upload",
};

export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const isForm = options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isForm ? {} : { "Content-Type": "application/json" }),
    ...((options.headers as Record<string, string>) || {}),
  };
  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try { const text = await res.text(); if (text) msg = text; } catch {}
    throw new Error(msg);
  }
  // Some endpoints may return empty body
  const text = await res.text();
  if (!text) return undefined as unknown as T;
  try { return JSON.parse(text) as T; } catch { return text as unknown as T; }
}

export async function uploadImageToCloudinary(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", CLOUDINARY.uploadPreset);
  const res = await fetch(CLOUDINARY.uploadUrl, { method: "POST", body: fd });
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json();
  return data.secure_url as string;
}

export async function uploadVideoToCloudinary(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", CLOUDINARY.uploadPreset);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY.cloudName}/video/upload`, { method: "POST", body: fd });
  if (!res.ok) throw new Error("Video upload failed");
  const data = await res.json();
  return data.secure_url as string;
}

export function isClientLikeAccount(accountType?: string) {
  if (!accountType) return false;
  const t = accountType.toLowerCase();
  return t === "client" || t === "patient" || t === "student";
}

// Avatar helpers
export function initialsFor(name?: string) {
  if (!name) return "U";
  return name.trim().split(/\s+/).slice(0, 2).map((s) => s[0]?.toUpperCase() ?? "").join("") || "U";
}
export function avatarFor(name?: string, url?: string | null) {
  if (url && url.trim().length > 0) return url;
  const seed = encodeURIComponent(name || "user");
  // ui-avatars provides clean initial-based fallback
  return `https://ui-avatars.com/api/?name=${seed}&background=0ea5a7&color=fff&size=200&bold=true`;
}
