// Isolated mock data for the Service Clients pharmacist workspace.
// This is intentionally separate from real backend services and can be
// swapped for live APIs later without touching other modules.

export type ServiceClientStatus =
  | "New request" | "Active chat" | "Scheduled" | "Completed" | "Awaiting follow-up";

export interface ServiceClient {
  id: string;
  name: string;
  avatar: string;
  ageRange?: string;
  location: string;
  summary: string;
  status: ServiceClientStatus;
  lastActivity: string;
  scheduledAt?: string;
  notes?: string;
  history: { date: string; note: string }[];
  messages: { id: string; from: "client" | "pharmacist"; text: string; time: string }[];
}

export interface ScheduledSession {
  id: string;
  clientId: string;
  clientName: string;
  type: "chat" | "phone" | "video";
  startsAt: string;
  status: "Upcoming" | "Completed" | "Rescheduled";
}

export interface Transaction {
  id: string;
  date: string;
  client: string;
  service: string;
  amount: number;
}

export interface Withdrawal {
  id: string;
  date: string;
  amount: number;
  method: string;
  status: "Pending" | "Processing" | "Paid" | "Failed";
}

const av = (seed: string) => `https://i.pravatar.cc/200?u=${encodeURIComponent(seed)}`;

export const serviceClients: ServiceClient[] = [
  {
    id: "c1", name: "Adaeze Obi", avatar: av("adaeze"), ageRange: "30-39",
    location: "Lagos, Nigeria", summary: "Hypertension medication review and lifestyle counselling.",
    status: "Active chat", lastActivity: "5m ago", notes: "On amlodipine 5mg; reports occasional ankle swelling.",
    history: [
      { date: "2026-05-20", note: "Initial consultation completed." },
      { date: "2026-05-24", note: "Side-effect follow-up scheduled." },
    ],
    messages: [
      { id: "m1", from: "client", text: "Good morning, my BP reading was 142/90 this morning.", time: "08:12" },
      { id: "m2", from: "pharmacist", text: "Noted. Let's review your evening dose timing and salt intake.", time: "08:15" },
      { id: "m3", from: "client", text: "Okay, I take it after dinner around 9pm.", time: "08:16" },
    ],
  },
  {
    id: "c2", name: "Tunde Adeyemi", avatar: av("tunde"), ageRange: "40-49",
    location: "Abuja, Nigeria", summary: "Type 2 diabetes — requesting metformin counselling.",
    status: "New request", lastActivity: "1h ago",
    history: [],
    messages: [{ id: "m1", from: "client", text: "Please I need help understanding my new prescription.", time: "Yesterday" }],
  },
  {
    id: "c3", name: "Chinwe Eze", avatar: av("chinwe"), ageRange: "20-29",
    location: "Port Harcourt, Nigeria", summary: "Antenatal supplement guidance.",
    status: "Scheduled", lastActivity: "Yesterday", scheduledAt: "2026-05-28 11:00",
    history: [{ date: "2026-05-22", note: "Booked video consultation." }],
    messages: [],
  },
  {
    id: "c4", name: "Samuel Okeke", avatar: av("samuel"), ageRange: "50-59",
    location: "Enugu, Nigeria", summary: "Cholesterol management & statin review.",
    status: "Completed", lastActivity: "3 days ago",
    history: [{ date: "2026-05-21", note: "Counselling completed. Follow-up in 30 days." }],
    messages: [],
  },
  {
    id: "c5", name: "Maryam Bello", avatar: av("maryam"), ageRange: "30-39",
    location: "Kano, Nigeria", summary: "Asthma inhaler technique review.",
    status: "Awaiting follow-up", lastActivity: "2 days ago",
    history: [{ date: "2026-05-22", note: "Inhaler technique demonstrated; recheck in one week." }],
    messages: [],
  },
];

export const scheduledSessions: ScheduledSession[] = [
  { id: "s1", clientId: "c3", clientName: "Chinwe Eze", type: "video", startsAt: "Today · 11:00", status: "Upcoming" },
  { id: "s2", clientId: "c1", clientName: "Adaeze Obi", type: "chat", startsAt: "Today · 15:30", status: "Upcoming" },
  { id: "s3", clientId: "c2", clientName: "Tunde Adeyemi", type: "phone", startsAt: "Tomorrow · 10:00", status: "Upcoming" },
];

export const transactions: Transaction[] = [
  { id: "t1", date: "2026-05-24", client: "Samuel Okeke", service: "Medication review", amount: 7500 },
  { id: "t2", date: "2026-05-22", client: "Chinwe Eze", service: "Antenatal counselling", amount: 5000 },
  { id: "t3", date: "2026-05-20", client: "Adaeze Obi", service: "Hypertension consult", amount: 6500 },
  { id: "t4", date: "2026-05-18", client: "Maryam Bello", service: "Asthma counselling", amount: 4500 },
];

export const withdrawals: Withdrawal[] = [
  { id: "w1", date: "2026-05-15", amount: 25000, method: "Bank transfer", status: "Paid" },
  { id: "w2", date: "2026-05-01", amount: 18000, method: "Bank transfer", status: "Paid" },
  { id: "w3", date: "2026-04-22", amount: 12000, method: "Bank transfer", status: "Processing" },
];

export const earningsSummary = {
  available: 23500,
  pending: 8000,
  totalEarned: 186500,
  thisMonth: 23500,
};

export const serviceStats = () => ({
  totalClients: serviceClients.length,
  activeChats: serviceClients.filter((c) => c.status === "Active chat").length,
  scheduled: scheduledSessions.filter((s) => s.status === "Upcoming").length,
  completed: serviceClients.filter((c) => c.status === "Completed").length,
});
