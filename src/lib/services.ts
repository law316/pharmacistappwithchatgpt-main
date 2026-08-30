// Real backend services. Replaces the prior mock layer.
// All endpoints documented inline.
import { apiFetch, uploadImageToCloudinary, avatarFor } from "./api";
import {
  pharmacists, students, studentChannels, channelMessages, notifications, drugs,
  studentAnswers, studentGenericAnswer, classifyStudentQuestion,
  type Pharmacist, type Student, type StudentChannel, type ChannelMessage,
  type StudentAIAnswer, type AIMode, type Notification, type Drug,
} from "./mock-data";

// ============ TYPES (backend-shaped) ============
export interface ApiUser {
  id: number;
  fullName: string;
  email?: string;
  accountType: "pharmacist" | "student";
  avatarUrl?: string | null;
  city?: string;
  country?: string;
  organization?: string;
  role?: string;
  professionalTitle?: string;
  school?: string;
  level?: string;
  interest?: string;
  bio?: string;
  specializations?: string;
  yearsExperience?: number;
  verified?: boolean;
}

export interface ApiSourceRef {
  documentName?: string;
  sourceTitle?: string;
  chunkIndex?: number;
  category?: string;
  citation?: string;
  pageNumber?: number;
  sectionTitle?: string;
}

export interface ApiAnswer {
  summary?: string;
  fullAnswer?: string;
  notes?: string[];
  flags?: string[];
  sources?: Array<{ title: string; type?: string; uploaded?: string; page?: string; confidence?: "High" | "Medium" | "Low" }>;
  confidence?: "High" | "Medium" | "Low";
}

export interface ApiHistoryItem {
  id: number;
  question: string;
  category: string;
  confidence?: "High" | "Medium" | "Low";
  sourcesCount?: number;
  saved?: boolean;
  createdAt: string;
  answer?: ApiAnswer;
}

export interface ApiPost {
  id: number;
  authorId: number;
  content: string;
  category: string;
  visibility: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  clinical?: boolean;
  likes: number;
  liked?: boolean;
  saved?: boolean;
  commentsCount: number;
  savesCount?: number;
  createdAt: string;
  author?: ApiUser;
}

export interface ApiComment {
  id: number;
  postId: number;
  authorId: number;
  content: string;
  createdAt: string;
  author?: ApiUser;
}

export interface ApiConversation {
  id: number;
  otherUser?: ApiUser;
  otherUserId?: number;
  lastMessage?: string;
  lastTime?: string;
  unread?: number;
  online?: boolean;
}

export interface ApiMessage {
  id: number;
  conversationId: number;
  senderId: number;
  receiverId?: number;
  content: string;
  attachmentUrl?: string;
  attachmentType?: string;
  createdAt?: string;
  time?: string;
  mine?: boolean;
  read?: boolean;
}

export interface ApiInteractionResult {
  userId: number;
  drugA: string;
  drugB: string;
  level: "Minor" | "Moderate" | "Major" | "Unknown";
  advice: string;
  counseling: string[];
  sources: any[];
  historyId?: number;
}

export interface ApiDocSummary {
  documentName: string;
  documentType?: string;
  category?: string;
  sourceTitle?: string;
  uploadedBy?: number;
  chunksCount?: number;
  uploadedAt?: string;
  status?: string;
}

// ============ AUTH ============
export const authService = {
  async login(email: string, password: string): Promise<ApiUser & { userId: number; message?: string }> {
    return apiFetch("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  },
  async register(payload: Record<string, unknown>): Promise<ApiUser & { userId: number; message?: string }> {
    return apiFetch("/api/auth/register", { method: "POST", body: JSON.stringify(payload) });
  },
};

// ============ PROFILE ============
export const profileService = {
  async getMe(userId: number): Promise<ApiUser> {
    return apiFetch(`/api/profile/me/${userId}`);
  },
  async updateMe(userId: number, patch: Partial<ApiUser> & Record<string, unknown>): Promise<ApiUser> {
    return apiFetch(`/api/profile/me/${userId}`, { method: "PUT", body: JSON.stringify(patch) });
  },
};

// ============ UPLOADS ============
export const uploadService = {
  uploadImageToCloudinary,
  // Backward-compat name for existing callers
  async uploadImage(file: File): Promise<string> { return uploadImageToCloudinary(file); },
};

// ============ AI CHAT (RAG) ============
export const aiAssistantService = {
  async chat(userId: number, query: string, conversationId?: number | null) {
    const body: Record<string, unknown> = { userId, query };
    if (conversationId) body.conversationId = conversationId;
    return apiFetch<{ userId: number; conversationId: number; answer: string; references: ApiSourceRef[] }>(
      "/api/rag/chat",
      { method: "POST", body: JSON.stringify(body) },
    );
  },
  async getHistory(userId: number): Promise<ApiHistoryItem[]> {
    return apiFetch(`/api/history/user/${userId}`);
  },
  async getHistoryDetail(historyId: number | string): Promise<ApiHistoryItem> {
    return apiFetch(`/api/history/${historyId}`);
  },
  async deleteHistory(historyId: number | string): Promise<void> {
    return apiFetch(`/api/history/${historyId}`, { method: "DELETE" });
  },
};

// ============ SAVED ANSWERS ============
export const savedAnswerService = {
  async list(userId: number): Promise<ApiHistoryItem[]> {
    return apiFetch(`/api/history/saved/${userId}`);
  },
  async save(historyId: number | string) {
    return apiFetch(`/api/history/${historyId}/save`, { method: "POST" });
  },
  async unsave(historyId: number | string) {
    return apiFetch(`/api/history/${historyId}/unsave`, { method: "POST" });
  },
};

// ============ COMMUNITY POSTS ============
export const postService = {
  async list(): Promise<ApiPost[]> {
    return apiFetch("/api/community/posts");
  },
  async get(postId: number | string): Promise<ApiPost> {
    return apiFetch(`/api/community/posts/${postId}`);
  },
  async listByUser(authorId: number): Promise<ApiPost[]> {
    return apiFetch(`/api/community/posts/user/${authorId}`);
  },
  async create(payload: {
    authorId: number; content: string; category: string; visibility: string;
    imageUrl?: string; videoUrl?: string; clinical?: boolean;
  }): Promise<ApiPost> {
    return apiFetch("/api/community/posts", {
      method: "POST",
      body: JSON.stringify({
        imageUrl: "", videoUrl: "", clinical: false, ...payload,
      }),
    });
  },
  async like(postId: number) {
    return apiFetch(`/api/community/posts/${postId}/like`, { method: "POST" });
  },
  async save(postId: number) {
    return apiFetch(`/api/community/posts/${postId}/save`, { method: "POST" });
  },
  async remove(postId: number, userId: number) {
    return apiFetch(`/api/community/posts/${postId}?userId=${userId}`, { method: "DELETE" });
  },
};

// ============ COMMENTS ============
export const commentService = {
  async listByPost(postId: number): Promise<ApiComment[]> {
    return apiFetch(`/api/community/comments/post/${postId}`);
  },
  async create(postId: number, authorId: number, content: string): Promise<ApiComment> {
    return apiFetch("/api/community/comments", { method: "POST", body: JSON.stringify({ postId, authorId, content }) });
  },
  async remove(commentId: number, userId: number) {
    return apiFetch(`/api/community/comments/${commentId}?userId=${userId}`, { method: "DELETE" });
  },
};

// ============ MESSAGING ============
export const messagingService = {
  async startConversation(currentUserId: number, otherUserId: number): Promise<ApiConversation> {
    return apiFetch("/api/messages/start", { method: "POST", body: JSON.stringify({ currentUserId, otherUserId }) });
  },
  async listConversations(userId: number): Promise<ApiConversation[]> {
    return apiFetch(`/api/messages/conversations/${userId}`);
  },
  async listMessages(conversationId: number, userId: number): Promise<ApiMessage[]> {
    return apiFetch(`/api/messages/conversation/${conversationId}?userId=${userId}`);
  },
  async sendMessage(payload: {
    conversationId: number; senderId: number; receiverId: number; content: string;
    attachmentUrl?: string; attachmentType?: string;
  }): Promise<ApiMessage> {
    return apiFetch("/api/messages/send", {
      method: "POST",
      body: JSON.stringify({ attachmentUrl: "", attachmentType: "", ...payload }),
    });
  },
  async markRead(conversationId: number, userId: number) {
    return apiFetch(`/api/messages/conversation/${conversationId}/read?userId=${userId}`, { method: "POST" });
  },
  async removeForUser(conversationId: number, userId: number) {
    return apiFetch(`/api/messages/conversation/${conversationId}?userId=${userId}`, { method: "DELETE" });
  },
};

// ============ DIRECTORY ============
export const directoryService = {
  async getPharmacists(): Promise<ApiUser[]> { return apiFetch("/api/directory/pharmacists"); },
  async getStudents(): Promise<ApiUser[]> { return apiFetch("/api/directory/students"); },
  async getAll(): Promise<ApiUser[]> { return apiFetch("/api/directory/users"); },
  async getUserProfile(userId: number | string): Promise<ApiUser> { return apiFetch(`/api/directory/users/${userId}`); },
};

// ============ INTERACTIONS ============
export const interactionService = {
  async check(payload: { userId: number; drugA: string; drugB: string; notes?: string }): Promise<ApiInteractionResult> {
    return apiFetch("/api/interactions/check", {
      method: "POST",
      body: JSON.stringify({ notes: "", ...payload }),
    });
  },
};

// ============ DOCUMENTS (read-only for users) ============
export const documentService = {
  async listSummaries(): Promise<ApiDocSummary[]> {
    return apiFetch("/api/rag/document-summaries");
  },
};

// ============ NOTIFICATIONS (still local mock — not in scope) ============
export const notificationService = {
  async list(): Promise<Notification[]> { return [...notifications]; },
  async unreadCount() { return notifications.filter((n) => !n.read).length; },
  async markRead(id: string) { const n = notifications.find((x) => x.id === id); if (n) n.read = true; return n; },
  async markAllRead() { notifications.forEach((n) => (n.read = true)); return notifications.length; },
};

// ============ DRUG LOOKUP (still local mock — not in scope) ============
export const drugLookupService = {
  async search(query: string): Promise<Drug[]> {
    if (!query) return drugs;
    const q = query.toLowerCase();
    return drugs.filter((d) => d.generic.toLowerCase().includes(q) || d.brands.some((b) => b.toLowerCase().includes(q)));
  },
  async getById(id: string) { return drugs.find((d) => d.id === id) ?? null; },
};

// ============ STUDENT FEATURES (mock — not in backend scope yet) ============
export const studentService = {
  async list() { return students; },
  async getById(id: string) { return students.find((s) => s.id === id) ?? null; },
};
export const mentorService = {
  async list() { return pharmacists.filter((p) => p.role === "Pharmacist"); },
};
export const studentChatService = {
  async listChannels(): Promise<StudentChannel[]> { return [...studentChannels]; },
  async listMessages(channelId: string): Promise<ChannelMessage[]> {
    const stored = typeof window !== "undefined" ? localStorage.getItem(`pa_chan_${channelId}`) : null;
    if (stored) {
      try { return [...channelMessages.filter((m) => m.channelId === channelId), ...JSON.parse(stored)]; } catch {}
    }
    return channelMessages.filter((m) => m.channelId === channelId);
  },
  async sendMessage(channelId: string, senderId: string, content: string): Promise<ChannelMessage> {
    const m: ChannelMessage = { id: `cm${Date.now()}`, channelId, senderId, content, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
    if (typeof window !== "undefined") {
      const key = `pa_chan_${channelId}`;
      const prev = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...prev, m]));
    }
    return m;
  },
};
export const aiStudentService = {
  async ask(question: string): Promise<{ answer: StudentAIAnswer }> {
    const key = classifyStudentQuestion(question);
    return { answer: key ? studentAnswers[key] : studentGenericAnswer };
  },
};
export const aiModeTag = { current: "pharmacist" as AIMode };

// Re-exports
export { avatarFor };
export type { Pharmacist, Student, StudentChannel, ChannelMessage, StudentAIAnswer, Notification, Drug };

// Helper: convert RAG references to AI source list compatible with existing UI
export function referencesToSources(refs: ApiSourceRef[] = []) {
  const seen = new Set<string>();
  const out: Array<{ title: string; type: string; uploaded: string; page: string; confidence: "High" | "Medium" | "Low" }> = [];
  for (const r of refs) {
    const title = r.sourceTitle || r.documentName || "Reference";
    let page = "";
    if (r.citation) {
      page = r.citation;
    } else if (r.pageNumber != null) {
      page = `${title}, page ${r.pageNumber}`;
    } else if (r.sectionTitle) {
      page = `${title}, ${r.sectionTitle}`;
    } else {
      page = `${title}, extracted section`;
    }
    const key = `${title}|${page}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      title,
      type: r.category || "Reference",
      uploaded: "",
      page,
      confidence: "Medium" as const,
    });
  }
  return out;
}
