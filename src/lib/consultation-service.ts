// Consultation order APIs (real backend). Best-effort: callers should handle
// failures gracefully and fall back to clean empty states.
import { apiFetch } from "./api";

export type ConsultationStatus =
  | "FREE_ACTIVE"
  | "PAID_REQUIRED"
  | "PAYMENT_SUBMITTED"
  | "PAYMENT_CONFIRMED"
  | "IN_PROGRESS"
  | "CLOSED"
  | "RATED"
  | string;

export interface ConsultationOrder {
  id: number;
  orderId?: number;
  conversationId?: number;
  clientId?: number;
  clientName?: string;
  clientPhone?: string;
  pharmacistId?: number;
  serviceType?: string;
  paid?: boolean;
  status: ConsultationStatus;
  requestedFee?: number;
  amountPaid?: number;
  paymentNote?: string;
  paymentReference?: string;
  paymentProofUrl?: string;
  paymentConfirmed?: boolean;
  platformFeeDue?: number;
  rating?: number;
  review?: string;
  reason?: string;
  createdAt?: string;
  updatedAt?: string;
  closedAt?: string;
}

export interface RemittanceInfo {
  unclearedPaidConsultations?: number;
  paidConsultationsSinceLastRemittance?: number;
  totalAmountPaid?: number;
  platformFeeDue?: number;
  maxUnclearedPaidOrders?: number;
  blockedFromPaidOrders?: boolean;
  lastRemittanceAt?: string;
}

export const ACTIVE_STATUSES: ConsultationStatus[] = [
  "FREE_ACTIVE", "PAID_REQUIRED", "PAYMENT_SUBMITTED", "PAYMENT_CONFIRMED", "IN_PROGRESS",
];
export const CLOSED_STATUSES: ConsultationStatus[] = ["CLOSED", "RATED"];

export const orderId = (o: ConsultationOrder) => o.orderId ?? o.id;

export const consultationService = {
  async listForPharmacist(pharmacistId: number): Promise<ConsultationOrder[]> {
    const res = await apiFetch<ConsultationOrder[]>(`/api/consultations/pharmacist/${pharmacistId}`);
    return Array.isArray(res) ? res : [];
  },
  async getOrder(id: number | string): Promise<ConsultationOrder> {
    return apiFetch(`/api/consultations/${id}`);
  },
  async requestPayment(id: number | string, body: { actorUserId: number; requestedFee: number; reason: string }) {
    return apiFetch(`/api/consultations/${id}/request-payment`, { method: "POST", body: JSON.stringify(body) });
  },
  async confirmPayment(id: number | string, body: { actorUserId: number }) {
    return apiFetch(`/api/consultations/${id}/confirm-payment`, { method: "POST", body: JSON.stringify(body) });
  },
  async close(id: number | string, body: { actorUserId: number }) {
    return apiFetch(`/api/consultations/${id}/close`, { method: "POST", body: JSON.stringify(body) });
  },
  async remittance(pharmacistId: number): Promise<RemittanceInfo> {
    return apiFetch(`/api/consultations/admin/pharmacist/${pharmacistId}/remittance`);
  },
};

// ============ PROFESSIONAL AGREEMENT ============
export const agreementLocalKey = (userId: number | string) =>
  `pharmacon_professional_agreement_accepted_${userId}`;

export function readLocalAgreement(userId?: number | string) {
  if (typeof window === "undefined" || userId == null) return false;
  try { return localStorage.getItem(agreementLocalKey(userId)) === "1"; } catch { return false; }
}
export function writeLocalAgreement(userId: number | string) {
  try { localStorage.setItem(agreementLocalKey(userId), "1"); } catch {}
}

export const professionalAgreementService = {
  async accept(userId: number) {
    return apiFetch(`/api/professional-agreement/${userId}/accept`, { method: "POST", body: JSON.stringify({}) });
  },
};

export const AGREEMENT_TERMS = [
  "I will provide professional pharmacist support responsibly.",
  "I will keep client health information confidential.",
  "I will not share client medical information outside the platform.",
  "I will use professional judgement and refer for clinical review where needed.",
  "I understand Pharmacon does not replace emergency care.",
  "I agree to follow Pharmacon consultation pricing rules.",
  "I agree to remit platform fees when due.",
  "I understand my account may be paused from receiving paid orders if I fail to remit required platform fees.",
  "I will not exploit or mislead clients.",
  "I will not prescribe outside my professional/legal scope.",
];

export const naira = (n?: number | null) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(Number(n ?? 0));
