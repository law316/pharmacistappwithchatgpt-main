// Mock data for Pharmacist Assistant. Replace with real API calls later.

export type Role = "Pharmacist" | "Pharmacy Technician" | "Pharmacy Student" | "Admin";

export interface Pharmacist {
  id: string;
  name: string;
  title: string;
  role: Role;
  organization: string;
  country: string;
  city: string;
  yearsExperience: number;
  bio: string;
  specializations: string[];
  avatar: string;
  badges: string[];
  verified: boolean;
}

export interface Post {
  id: string;
  authorId: string;
  category: string;
  visibility: "Public" | "Pharmacists only" | "Connections only";
  content: string;
  image?: string;
  createdAt: string;
  likes: number;
  liked?: boolean;
  saved?: boolean;
  commentsCount: number;
  clinical?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantId: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  online: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string; // "me" for current user
  content: string;
  time: string;
  read: boolean;
}

export interface AISource {
  title: string;
  type: string;
  uploaded: string;
  page: string;
  confidence: "High" | "Medium" | "Low";
}

export interface AIAnswer {
  summary: string;
  notes: string[];
  flags: string[];
  sources: AISource[];
  confidence: "High" | "Medium" | "Low";
}

export interface SearchHistoryItem {
  id: string;
  question: string;
  category: string;
  confidence: "High" | "Medium" | "Low";
  sourcesCount: number;
  saved: boolean;
  createdAt: string;
  answer: AIAnswer;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: string;
  reliability: string;
  uploadedBy: string;
  uploadedAt: string;
  status: "Processing" | "Indexed" | "Failed";
  lastUpdated: string;
}

export interface Drug {
  id: string;
  generic: string;
  brands: string[];
  drugClass: string;
  uses: string[];
  contraindications: string[];
  sideEffects: string[];
  counseling: string[];
  interactions: string[];
  storage: string;
  sources: string[];
}

const avatar = (seed: string) => `https://i.pravatar.cc/200?u=${seed}`;

export const currentUserId = "u1";

export const pharmacists: Pharmacist[] = [
  { id: "u1", name: "Dr. Amina Bello", title: "Clinical Pharmacist", role: "Pharmacist", organization: "Lagos University Teaching Hospital", country: "Nigeria", city: "Lagos", yearsExperience: 8, bio: "Clinical pharmacist focused on cardiovascular and infectious disease therapy. Passionate about evidence-based pharmacy practice across Africa.", specializations: ["Clinical pharmacy", "Cardiology", "Antimicrobial stewardship"], avatar: avatar("amina"), badges: ["Verified Pharmacist", "Contributor", "AI Reference User"], verified: true },
  { id: "u2", name: "Kwame Mensah", title: "Community Pharmacist", role: "Pharmacist", organization: "HealthPlus Pharmacy", country: "Ghana", city: "Accra", yearsExperience: 6, bio: "Community pharmacist serving Accra. Counseling specialist in chronic disease management.", specializations: ["Community pharmacy", "Diabetes care"], avatar: avatar("kwame"), badges: ["Verified Pharmacist", "Community Helper"], verified: true },
  { id: "u3", name: "Grace Wanjiru", title: "Hospital Pharmacist", role: "Pharmacist", organization: "Kenyatta National Hospital", country: "Kenya", city: "Nairobi", yearsExperience: 10, bio: "Hospital pharmacist with focus on oncology supportive care.", specializations: ["Hospital pharmacy", "Oncology"], avatar: avatar("grace"), badges: ["Verified Pharmacist"], verified: true },
  { id: "u4", name: "Thabo Nkosi", title: "Industrial Pharmacist", role: "Pharmacist", organization: "Aspen Pharmacare", country: "South Africa", city: "Johannesburg", yearsExperience: 12, bio: "Industrial pharmacist working on regulatory affairs and quality.", specializations: ["Industrial pharmacy", "Regulatory"], avatar: avatar("thabo"), badges: ["Verified Pharmacist", "Contributor"], verified: true },
  { id: "u5", name: "Claudine Uwase", title: "Public Health Pharmacist", role: "Pharmacist", organization: "Ministry of Health", country: "Rwanda", city: "Kigali", yearsExperience: 5, bio: "Public health pharmacist driving immunization programs.", specializations: ["Public health", "Vaccines"], avatar: avatar("claudine"), badges: ["Verified Pharmacist"], verified: true },
  { id: "u6", name: "Samuel Okello", title: "Pharmacy Technician", role: "Pharmacy Technician", organization: "Mulago Hospital", country: "Uganda", city: "Kampala", yearsExperience: 4, bio: "Hospital pharmacy technician supporting inpatient services.", specializations: ["Hospital pharmacy"], avatar: avatar("samuel"), badges: ["Community Helper"], verified: false },
  { id: "u7", name: "Mariam Hassan", title: "Clinical Pharmacist", role: "Pharmacist", organization: "Cairo University Hospital", country: "Egypt", city: "Cairo", yearsExperience: 9, bio: "Clinical pharmacist focused on critical care.", specializations: ["Clinical pharmacy", "Critical care"], avatar: avatar("mariam"), badges: ["Verified Pharmacist", "AI Reference User"], verified: true },
  { id: "u8", name: "Joseph Mwangi", title: "Pharmacy Student", role: "Pharmacy Student", organization: "University of Dar es Salaam", country: "Tanzania", city: "Dar es Salaam", yearsExperience: 0, bio: "Final-year PharmD student.", specializations: ["Academic/research"], avatar: avatar("joseph"), badges: [], verified: false },
  { id: "u9", name: "Chinedu Obi", title: "Hospital Pharmacist", role: "Pharmacist", organization: "University College Hospital Ibadan", country: "Nigeria", city: "Ibadan", yearsExperience: 7, bio: "Hospital pharmacist, antimicrobial stewardship lead.", specializations: ["Hospital pharmacy", "Antimicrobial stewardship"], avatar: avatar("chinedu"), badges: ["Verified Pharmacist", "Contributor"], verified: true },
  { id: "u10", name: "Linda Adjei", title: "Academic Pharmacist", role: "Pharmacist", organization: "University of Ghana", country: "Ghana", city: "Legon", yearsExperience: 14, bio: "Senior lecturer and researcher in pharmacology.", specializations: ["Academic/research", "Pharmacology"], avatar: avatar("linda"), badges: ["Verified Pharmacist", "Contributor"], verified: true },
];

export const posts: Post[] = [
  { id: "p1", authorId: "u2", category: "Drug information", visibility: "Public", content: "Quick reminder for community colleagues: counsel patients on metformin to take with meals to reduce GI upset. What other tips do you share?", createdAt: "2h", likes: 24, commentsCount: 6, clinical: true },
  { id: "p2", authorId: "u3", category: "Case discussion", visibility: "Pharmacists only", content: "Interesting case today — patient on warfarin started ciprofloxacin elsewhere. INR jumped to 5.8. We held warfarin and rechecked in 48h. Always screen for drug interactions on antibiotic initiation.", createdAt: "5h", likes: 41, commentsCount: 12, clinical: true },
  { id: "p3", authorId: "u5", category: "Public health", visibility: "Public", content: "Our community pharmacy vaccination drive in Kigali reached 1,200 patients this month. Pharmacists are essential public-health partners. 💊", createdAt: "1d", likes: 88, commentsCount: 9, image: "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?w=900" },
  { id: "p4", authorId: "u4", category: "Research", visibility: "Public", content: "New paper on bioequivalence testing in African manufacturing — happy to share PDF with anyone interested.", createdAt: "1d", likes: 17, commentsCount: 3 },
  { id: "p5", authorId: "u7", category: "Question", visibility: "Pharmacists only", content: "Colleagues — how do you handle paracetamol dosing in patients with mild hepatic impairment in your facility? Looking for practical protocols.", createdAt: "2d", likes: 12, commentsCount: 8, clinical: true },
  { id: "p6", authorId: "u9", category: "Pharmacy practice", visibility: "Public", content: "Reminder: separate antacid intake from ciprofloxacin by at least 2 hours to avoid chelation and reduced absorption.", createdAt: "3d", likes: 33, commentsCount: 4, clinical: true },
  { id: "p7", authorId: "u10", category: "Career", visibility: "Public", content: "Mentorship matters. If you're a young pharmacist looking to grow into research, my DMs are open.", createdAt: "4d", likes: 59, commentsCount: 11 },
  { id: "p8", authorId: "u1", category: "Announcement", visibility: "Public", content: "Excited to share that I'll be speaking at the West Africa Pharmacy Conference in November. Topic: Pharmacist-led antimicrobial stewardship.", createdAt: "5d", likes: 102, commentsCount: 18 },
];

export const comments: Comment[] = [
  { id: "c1", postId: "p1", authorId: "u3", content: "Also remind them to monitor for B12 deficiency on long-term use.", createdAt: "1h" },
  { id: "c2", postId: "p1", authorId: "u9", content: "Hold before contrast imaging too.", createdAt: "1h" },
  { id: "c3", postId: "p2", authorId: "u1", content: "Classic interaction. Great catch.", createdAt: "4h" },
  { id: "c4", postId: "p2", authorId: "u7", content: "We've seen the same with metronidazole. Always counsel on bleeding signs.", createdAt: "3h" },
  { id: "c5", postId: "p5", authorId: "u1", content: "We cap at 2g/day in mild impairment and avoid chronic use.", createdAt: "1d" },
];

export const conversations: Conversation[] = [
  { id: "cv1", participantId: "u2", lastMessage: "Sure — I'll send the counseling sheet.", lastTime: "10:42", unread: 2, online: true },
  { id: "cv2", participantId: "u3", lastMessage: "Did you see the latest INR result?", lastTime: "09:15", unread: 0, online: true },
  { id: "cv3", participantId: "u7", lastMessage: "Thanks for the reference!", lastTime: "Yesterday", unread: 0, online: false },
  { id: "cv4", participantId: "u9", lastMessage: "Stewardship meeting Friday?", lastTime: "Mon", unread: 1, online: false },
  { id: "cv5", participantId: "u5", lastMessage: "Vaccination data attached.", lastTime: "Sun", unread: 0, online: true },
];

export const messages: Message[] = [
  { id: "m1", conversationId: "cv1", senderId: "u2", content: "Hi Amina — quick question on metformin counseling.", time: "10:30", read: true },
  { id: "m2", conversationId: "cv1", senderId: "u1", content: "Sure, what's up?", time: "10:33", read: true },
  { id: "m3", conversationId: "cv1", senderId: "u2", content: "Patient asks about GI side effects — best wording?", time: "10:38", read: true },
  { id: "m4", conversationId: "cv1", senderId: "u2", content: "Sure — I'll send the counseling sheet.", time: "10:42", read: false },
  { id: "m5", conversationId: "cv2", senderId: "u3", content: "Did you see the latest INR result?", time: "09:15", read: true },
  { id: "m6", conversationId: "cv2", senderId: "u1", content: "Yes — held warfarin, recheck 48h.", time: "09:20", read: true },
  { id: "m7", conversationId: "cv3", senderId: "u7", content: "Thanks for the reference!", time: "Yesterday", read: true },
  { id: "m8", conversationId: "cv4", senderId: "u9", content: "Stewardship meeting Friday?", time: "Mon", read: false },
  { id: "m9", conversationId: "cv5", senderId: "u5", content: "Vaccination data attached.", time: "Sun", read: true },
  { id: "m10", conversationId: "cv5", senderId: "u1", content: "Got it — reviewing now.", time: "Sun", read: true },
];

// ---------------------------------------------------------------------------
// Mock answers, generic + refusal templates.
// Declared BEFORE searchHistory so seed entries can reference them safely.
// Any change here must keep this ordering: answers -> helpers -> searchHistory.
// ---------------------------------------------------------------------------

export const mockAnswers: Record<string, AIAnswer> = {
  metformin: {
    summary: "Metformin is a first-line oral agent for type 2 diabetes. Counseling should focus on dosing with meals, GI tolerance, renal monitoring, and B12 status on long-term therapy.",
    notes: [
      "Take with or just after meals to reduce GI upset.",
      "Titrate dose slowly to improve tolerance.",
      "Monitor renal function at least annually; avoid in eGFR <30.",
      "Consider B12 monitoring on long-term use.",
      "Hold before iodinated contrast per local protocol.",
    ],
    flags: [
      "Contraindicated in severe renal impairment (eGFR <30 mL/min/1.73m²).",
      "Avoid in acute metabolic acidosis.",
      "Caution in hepatic impairment and heavy alcohol use.",
    ],
    sources: [
      { title: "BNF 84 — Antidiabetics", type: "Clinical guideline", uploaded: "2025-09-12", page: "p. 712", confidence: "High" },
      { title: "Metformin Manufacturer SmPC", type: "Drug monograph", uploaded: "2025-10-02", page: "Section 4.2", confidence: "High" },
      { title: "WHO EML 2023", type: "Formulary", uploaded: "2025-08-20", page: "Endocrine", confidence: "Medium" },
    ],
    confidence: "High",
  },
  ciprofloxacin: {
    summary: "Ciprofloxacin absorption is significantly reduced when co-administered with antacids, dairy, or polyvalent cations due to chelation. Separate administration by at least 2 hours.",
    notes: [
      "Take ciprofloxacin 2h before or 6h after antacids/dairy/iron.",
      "Counsel on hydration to reduce crystalluria risk.",
      "Advise on photosensitivity precautions.",
    ],
    flags: [
      "Increases warfarin effect — monitor INR.",
      "QT prolongation risk; caution with other QT-prolonging drugs.",
      "Tendinopathy risk, especially with corticosteroids and in older adults.",
    ],
    sources: [
      { title: "Drug Interaction Reference 2025", type: "Interaction reference", uploaded: "2025-11-04", page: "Quinolones", confidence: "High" },
      { title: "Ciprofloxacin SmPC", type: "Drug monograph", uploaded: "2025-09-15", page: "Section 4.5", confidence: "High" },
    ],
    confidence: "High",
  },
  ibuprofen: {
    summary: "Ibuprofen is a commonly used NSAID. Key contraindications include active GI bleeding, severe heart failure, severe renal impairment, and the third trimester of pregnancy.",
    notes: [
      "Use lowest effective dose for shortest duration.",
      "Take with food to reduce GI irritation.",
      "Counsel on signs of GI bleeding.",
    ],
    flags: [
      "Avoid in third-trimester pregnancy.",
      "Caution in renal impairment, hypertension, heart failure.",
      "Interactions with anticoagulants and ACE inhibitors.",
    ],
    sources: [
      { title: "BNF 84 — Analgesics", type: "Clinical guideline", uploaded: "2025-09-12", page: "p. 410", confidence: "High" },
      { title: "WHO EML 2023", type: "Formulary", uploaded: "2025-08-20", page: "Analgesics", confidence: "Medium" },
      { title: "Ibuprofen SmPC", type: "Drug monograph", uploaded: "2025-09-15", page: "Section 4.3", confidence: "High" },
    ],
    confidence: "High",
  },
  warfarin: {
    summary: "Before dispensing warfarin, verify indication, current INR, target INR range, recent dose changes, interacting medications, and patient counseling on bleeding signs and dietary consistency.",
    notes: [
      "Confirm INR result and target range.",
      "Screen for new interacting medications, especially antibiotics and NSAIDs.",
      "Reinforce consistent vitamin K dietary intake.",
      "Counsel on bleeding/bruising and missed-dose handling.",
    ],
    flags: [
      "Pregnancy contraindication.",
      "Active bleeding contraindication.",
      "Multiple drug and food interactions — always reassess at each refill.",
    ],
    sources: [
      { title: "Local Anticoagulation Guideline", type: "Clinical guideline", uploaded: "2025-07-10", page: "Sect. 3", confidence: "High" },
      { title: "Warfarin Counseling Guide", type: "Counseling guide", uploaded: "2025-11-01", page: "All", confidence: "High" },
      { title: "BNF 84 — Anticoagulants", type: "Clinical guideline", uploaded: "2025-09-12", page: "p. 188", confidence: "High" },
      { title: "Drug Interaction Reference 2025", type: "Interaction reference", uploaded: "2025-11-04", page: "Anticoagulants", confidence: "High" },
    ],
    confidence: "High",
  },
  paracetamol: {
    summary: "Paracetamol is generally safe at standard adult doses (max 4g/day). In hepatic impairment, dose reduction and avoiding chronic use is advised. Avoid in severe hepatic impairment.",
    notes: [
      "Adult max 4g/day; consider 2–3g/day cap in mild–moderate hepatic impairment.",
      "Avoid combining multiple paracetamol-containing products.",
      "Counsel on hepatotoxicity risk in overdose.",
    ],
    flags: [
      "Avoid in severe hepatic impairment.",
      "Caution with chronic alcohol use.",
    ],
    sources: [
      { title: "BNF 84 — Analgesics", type: "Clinical guideline", uploaded: "2025-09-12", page: "p. 405", confidence: "High" },
      { title: "WHO EML 2023", type: "Formulary", uploaded: "2025-08-20", page: "Analgesics", confidence: "Medium" },
    ],
    confidence: "Medium",
  },
  amoxicillin: {
    summary: "Amoxicillin is a first-line beta-lactam for many community infections. Contraindicated in penicillin hypersensitivity. Counsel on completing the course and reporting rash.",
    notes: [
      "Complete full course as prescribed.",
      "Report any rash, especially with mononucleosis.",
      "Refrigerate reconstituted suspension.",
    ],
    flags: ["Penicillin hypersensitivity contraindication."],
    sources: [
      { title: "BNF 84 — Antibacterials", type: "Clinical guideline", uploaded: "2025-09-12", page: "p. 540", confidence: "High" },
    ],
    confidence: "High",
  },
  antacids: {
    summary: "Antacids reduce absorption of several drugs (e.g. fluoroquinolones, tetracyclines, levothyroxine, iron). Always separate dosing.",
    notes: [
      "Separate antacids from interacting medicines by 2–4 hours.",
      "Counsel on chronic-use risks and underlying cause assessment.",
    ],
    flags: ["Reduced absorption of multiple drugs.", "May mask serious GI pathology if used long-term."],
    sources: [
      { title: "Drug Interaction Reference 2025", type: "Interaction reference", uploaded: "2025-11-04", page: "GI agents", confidence: "High" },
    ],
    confidence: "High",
  },
};

export const genericAnswer: AIAnswer = {
  summary: "Reference information is available, but please verify against official product information and your local formulary for patient-specific decisions.",
  notes: [
    "Confirm indication, dose, route, and duration with official sources.",
    "Check for patient-specific factors: pregnancy, lactation, renal/hepatic function, allergies.",
    "Screen for drug-drug and drug-disease interactions.",
  ],
  flags: [
    "No strong direct reference matched in the indexed knowledge base.",
    "Treat this answer as low-confidence reference support only.",
  ],
  sources: [
    { title: "BNF 84 — General Reference", type: "Clinical guideline", uploaded: "2025-09-12", page: "Index", confidence: "Low" },
  ],
  confidence: "Low",
};

export const refusalAnswer: AIAnswer = {
  summary: "I can provide reference information, but I cannot make a diagnosis, prescribe, or replace professional clinical judgement. Please consult official clinical guidance and patient-specific assessment.",
  notes: [
    "Refer the patient to a qualified clinician for diagnosis or prescribing.",
    "Use this assistant for reference support only.",
  ],
  flags: ["Out-of-scope clinical decision request."],
  sources: [],
  confidence: "Low",
};

// Runtime guard — guarantees an answer exists even if a key is missing or
// the answer maps were somehow not initialized when first accessed.
export function buildAnswer(key: string): AIAnswer {
  if (mockAnswers && Object.prototype.hasOwnProperty.call(mockAnswers, key)) {
    return mockAnswers[key];
  }
  return genericAnswer ?? refusalAnswer;
}

// ---------------------------------------------------------------------------
// Search history — seeded inline AFTER answers are fully initialized.
// Using an IIFE factory makes the dependency on mockAnswers/buildAnswer
// explicit and avoids any temporal-dead-zone risk from module hoisting.
// ---------------------------------------------------------------------------
function seedSearchHistory(): SearchHistoryItem[] {
  if (!mockAnswers || !genericAnswer) {
    // Defensive: should never happen given declaration order above.
    return [];
  }
  return [
    { id: "s1", question: "What are the main counseling points for metformin?", category: "Counseling", confidence: "High", sourcesCount: 3, saved: true, createdAt: "Today, 10:14", answer: buildAnswer("metformin") },
    { id: "s2", question: "Can ciprofloxacin interact with antacids?", category: "Interaction", confidence: "High", sourcesCount: 2, saved: true, createdAt: "Yesterday, 16:22", answer: buildAnswer("ciprofloxacin") },
    { id: "s3", question: "Summarize contraindications for ibuprofen", category: "Contraindication", confidence: "High", sourcesCount: 3, saved: false, createdAt: "Mon, 09:01", answer: buildAnswer("ibuprofen") },
    { id: "s4", question: "What should I check before dispensing warfarin?", category: "Drug information", confidence: "High", sourcesCount: 4, saved: true, createdAt: "Sun, 14:33", answer: buildAnswer("warfarin") },
    { id: "s5", question: "Paracetamol dose in hepatic impairment?", category: "Dosage reference", confidence: "Medium", sourcesCount: 2, saved: false, createdAt: "Sat, 11:00", answer: buildAnswer("paracetamol") },
  ];
}

export const searchHistory: SearchHistoryItem[] = seedSearchHistory();

export const documents: DocumentItem[] = [
  { id: "d1", title: "BNF 84 — Cardiovascular chapter", category: "Clinical guideline", reliability: "Official guideline", uploadedBy: "Dr. Amina Bello", uploadedAt: "2025-09-12", status: "Indexed", lastUpdated: "2025-09-13" },
  { id: "d2", title: "WHO Essential Medicines List 2023", category: "Formulary", reliability: "Official guideline", uploadedBy: "Linda Adjei", uploadedAt: "2025-08-20", status: "Indexed", lastUpdated: "2025-08-21" },
  { id: "d3", title: "Metformin Manufacturer SmPC", category: "Drug monograph", reliability: "Manufacturer document", uploadedBy: "Kwame Mensah", uploadedAt: "2025-10-02", status: "Indexed", lastUpdated: "2025-10-02" },
  { id: "d4", title: "Antimicrobial Stewardship — Local Protocol", category: "Clinical guideline", reliability: "Internal pharmacy note", uploadedBy: "Chinedu Obi", uploadedAt: "2025-10-18", status: "Indexed", lastUpdated: "2025-10-19" },
  { id: "d5", title: "Warfarin Counseling Guide", category: "Counseling guide", reliability: "Peer-reviewed source", uploadedBy: "Grace Wanjiru", uploadedAt: "2025-11-01", status: "Processing", lastUpdated: "2025-11-01" },
  { id: "d6", title: "Drug Interaction Reference 2025", category: "Interaction reference", reliability: "Peer-reviewed source", uploadedBy: "Mariam Hassan", uploadedAt: "2025-11-04", status: "Indexed", lastUpdated: "2025-11-04" },
];

export const drugs: Drug[] = [
  { id: "dr1", generic: "Metformin", brands: ["Glucophage", "Glumet"], drugClass: "Biguanide antihyperglycaemic", uses: ["Type 2 diabetes mellitus", "PCOS (off-label)"], contraindications: ["Severe renal impairment (eGFR <30)", "Acute metabolic acidosis"], sideEffects: ["GI upset", "Metallic taste", "B12 deficiency on long-term use"], counseling: ["Take with meals to reduce GI side effects", "Avoid excess alcohol", "Hold before contrast imaging per protocol"], interactions: ["Iodinated contrast", "Alcohol", "Cimetidine"], storage: "Below 25°C, dry place.", sources: ["BNF 84", "Manufacturer SmPC", "WHO EML"] },
  { id: "dr2", generic: "Ibuprofen", brands: ["Brufen", "Nurofen"], drugClass: "NSAID", uses: ["Mild–moderate pain", "Fever", "Inflammation"], contraindications: ["Active GI bleeding", "Severe heart failure", "Third-trimester pregnancy"], sideEffects: ["Dyspepsia", "Renal impairment", "Hypertension"], counseling: ["Take with food", "Use lowest effective dose", "Hydrate well"], interactions: ["Anticoagulants", "ACE inhibitors", "Lithium"], storage: "Below 25°C.", sources: ["BNF 84", "WHO EML"] },
  { id: "dr3", generic: "Ciprofloxacin", brands: ["Cipro", "Ciproxin"], drugClass: "Fluoroquinolone antibiotic", uses: ["UTI", "Selected GI infections"], contraindications: ["Known QT prolongation", "Tendon disorders history"], sideEffects: ["GI upset", "QT prolongation", "Tendinopathy"], counseling: ["Separate from antacids/dairy by 2h", "Stay hydrated", "Avoid sun exposure"], interactions: ["Antacids", "Warfarin", "Theophylline"], storage: "Below 25°C.", sources: ["BNF 84", "Manufacturer SmPC"] },
  { id: "dr4", generic: "Warfarin", brands: ["Coumadin"], drugClass: "Vitamin K antagonist anticoagulant", uses: ["Atrial fibrillation", "VTE prevention/treatment"], contraindications: ["Active bleeding", "Pregnancy"], sideEffects: ["Bleeding", "Bruising"], counseling: ["Maintain consistent vitamin K intake", "Report bleeding/bruising", "Attend INR monitoring"], interactions: ["Antibiotics (incl. ciprofloxacin)", "NSAIDs", "Amiodarone"], storage: "Below 25°C.", sources: ["BNF 84", "Local anticoagulation guideline"] },
  { id: "dr5", generic: "Paracetamol", brands: ["Panadol", "Tylenol"], drugClass: "Analgesic / antipyretic", uses: ["Pain", "Fever"], contraindications: ["Severe hepatic impairment"], sideEffects: ["Hepatotoxicity in overdose"], counseling: ["Do not exceed 4g/day in adults", "Avoid combining multiple paracetamol-containing products"], interactions: ["Warfarin (high-dose chronic)", "Alcohol"], storage: "Below 25°C.", sources: ["BNF 84", "WHO EML"] },
  { id: "dr6", generic: "Amoxicillin", brands: ["Amoxil"], drugClass: "Penicillin antibiotic", uses: ["Respiratory infections", "Otitis media", "UTI"], contraindications: ["Penicillin hypersensitivity"], sideEffects: ["Rash", "GI upset"], counseling: ["Complete the full course", "Report rash immediately"], interactions: ["Methotrexate", "Allopurinol"], storage: "Below 25°C; refrigerate suspension.", sources: ["BNF 84"] },
];

export function getPharmacist(id: string) {
  return pharmacists.find((p) => p.id === id) ?? pharmacists[0];
}

export function classifyQuestion(q: string): { key?: keyof typeof mockAnswers; refuse: boolean } {
  const text = q.toLowerCase();
  const refuseTriggers = ["diagnose", "diagnosis", "prescribe", "prescription for my", "should i take", "what should the patient take", "emergency"];
  if (refuseTriggers.some((t) => text.includes(t))) return { refuse: true };
  const keys: (keyof typeof mockAnswers)[] = ["metformin", "ibuprofen", "ciprofloxacin", "warfarin", "paracetamol", "amoxicillin", "antacids"];
  for (const k of keys) if (text.includes(k)) return { key: k, refuse: false };
  return { refuse: false };
}

// ============ NOTIFICATIONS ============
export type NotificationType = "like" | "comment" | "message" | "connection" | "knowledge";
export interface Notification {
  id: string;
  type: NotificationType;
  actorId?: string;
  title: string;
  body: string;
  link: string;
  time: string;
  read: boolean;
}

export const notifications: Notification[] = [
  { id: "n1", type: "message", actorId: "u2", title: "New message from Dr. Kwame Mensah", body: "Thanks for the warfarin reference — really helpful.", link: "/messages", time: "2m", read: false },
  { id: "n2", type: "connection", actorId: "u4", title: "Connection request", body: "Dr. Fatima Diallo wants to connect with you.", link: "/u/u4", time: "18m", read: false },
  { id: "n3", type: "like", actorId: "u5", title: "Dr. Joseph Mwangi liked your post", body: "Your post on antimicrobial stewardship received a new like.", link: "/feed/p8", time: "1h", read: false },
  { id: "n4", type: "comment", actorId: "u3", title: "New comment on your post", body: "“Great points — we follow a similar protocol at our hospital.”", link: "/feed/p2", time: "3h", read: true },
  { id: "n5", type: "knowledge", title: "Knowledge base updated", body: "WHO Essential Medicines List 2024 reference was added.", link: "/documents", time: "6h", read: false },
  { id: "n6", type: "like", actorId: "u7", title: "Dr. Ngozi Eze liked your answer", body: "Your saved answer on metformin was liked.", link: "/saved", time: "1d", read: true },
  { id: "n7", type: "knowledge", title: "New clinical guideline", body: "Updated paracetamol dosing guidance is now available in references.", link: "/drugs", time: "1d", read: true },
  { id: "n8", type: "comment", actorId: "u9", title: "Reply to your comment", body: "“Yes, separating antacids by 2h is the standard counselling point.”", link: "/feed/p6", time: "2d", read: true },
  { id: "n9", type: "connection", actorId: "u10", title: "Connection accepted", body: "Dr. Samuel Okoro accepted your connection request.", link: "/u/u10", time: "3d", read: true },
];

// ============ STUDENTS ============
export interface Student {
  id: string;
  name: string;
  email: string;
  country: string;
  city: string;
  school: string;
  level: string; // e.g. "Year 4"
  interests: string[];
  bio: string;
  avatar: string;
  graduationYear?: number;
  lookingForMentor?: boolean;
}

export const STUDENT_INTERESTS = [
  "Clinical pharmacy", "Community pharmacy", "Hospital pharmacy",
  "Industrial pharmacy", "Research", "Public health", "Pharmacology", "Pharmaceutics",
];

export const STUDENT_LEVELS = ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5", "Intern", "Postgraduate"];

const ava = (s: string) => `https://i.pravatar.cc/200?u=${s}`;

export const students: Student[] = [
  { id: "s1", name: "Aisha Ibrahim", email: "aisha@uni.ng", country: "Nigeria", city: "Zaria", school: "Ahmadu Bello University", level: "Year 4", interests: ["Clinical pharmacy", "Pharmacology"], bio: "Aspiring clinical pharmacist passionate about antimicrobial stewardship.", avatar: ava("aisha-s"), graduationYear: 2026, lookingForMentor: true },
  { id: "s2", name: "Daniel Owusu", email: "daniel@ug.edu.gh", country: "Ghana", city: "Kumasi", school: "KNUST", level: "Year 3", interests: ["Community pharmacy", "Public health"], bio: "Community-focused pharmacy student.", avatar: ava("daniel-s"), graduationYear: 2027, lookingForMentor: true },
  { id: "s3", name: "Fatima Diallo", email: "fatima@uni.sn", country: "Senegal", city: "Dakar", school: "Université Cheikh Anta Diop", level: "Year 5", interests: ["Hospital pharmacy", "Pharmaceutics"], bio: "Final year student preparing for hospital internship.", avatar: ava("fatima-s"), graduationYear: 2025, lookingForMentor: false },
  { id: "s4", name: "Brian Otieno", email: "brian@uon.ac.ke", country: "Kenya", city: "Nairobi", school: "University of Nairobi", level: "Year 2", interests: ["Research", "Pharmacology"], bio: "Curious about drug discovery and pharmacology.", avatar: ava("brian-s"), graduationYear: 2028, lookingForMentor: true },
  { id: "s5", name: "Naledi Khumalo", email: "naledi@wits.ac.za", country: "South Africa", city: "Johannesburg", school: "University of the Witwatersrand", level: "Year 4", interests: ["Industrial pharmacy", "Research"], bio: "Industrial pharmacy enthusiast.", avatar: ava("naledi-s"), graduationYear: 2026, lookingForMentor: true },
  { id: "s6", name: "Kwabena Asante", email: "kwabena@ug.edu.gh", country: "Ghana", city: "Accra", school: "University of Ghana", level: "Year 3", interests: ["Clinical pharmacy"], bio: "Loves bedside clinical work.", avatar: ava("kwabena-s"), graduationYear: 2027, lookingForMentor: false },
  { id: "s7", name: "Zola Ndlovu", email: "zola@ukzn.ac.za", country: "South Africa", city: "Durban", school: "UKZN", level: "Year 5", interests: ["Public health"], bio: "Public-health pharmacy student.", avatar: ava("zola-s"), graduationYear: 2025, lookingForMentor: true },
  { id: "s8", name: "Yusuf Abdi", email: "yusuf@ku.edu", country: "Kenya", city: "Mombasa", school: "Kenyatta University", level: "Year 2", interests: ["Pharmaceutics", "Industrial pharmacy"], bio: "Interested in formulation science.", avatar: ava("yusuf-s"), graduationYear: 2028, lookingForMentor: true },
  { id: "s9", name: "Esther Mwale", email: "esther@unza.zm", country: "Zambia", city: "Lusaka", school: "University of Zambia", level: "Year 4", interests: ["Clinical pharmacy", "Research"], bio: "Aspiring clinical researcher.", avatar: ava("esther-s"), graduationYear: 2026, lookingForMentor: true },
  { id: "s10", name: "Tendai Moyo", email: "tendai@uz.ac.zw", country: "Zimbabwe", city: "Harare", school: "University of Zimbabwe", level: "Year 3", interests: ["Hospital pharmacy", "Pharmacology"], bio: "Hospital pharmacy track.", avatar: ava("tendai-s"), graduationYear: 2027, lookingForMentor: false },
  { id: "s11", name: "Ngozi Eze", email: "ngozi@unilag.ng", country: "Nigeria", city: "Lagos", school: "University of Lagos", level: "Year 5", interests: ["Clinical pharmacy", "Public health"], bio: "Final year, exam prep mode.", avatar: ava("ngozi-s"), graduationYear: 2025, lookingForMentor: true },
  { id: "s12", name: "Omar El-Sayed", email: "omar@cu.edu.eg", country: "Egypt", city: "Cairo", school: "Cairo University", level: "Year 4", interests: ["Pharmacology", "Research"], bio: "Pharmacology research enthusiast.", avatar: ava("omar-s"), graduationYear: 2026, lookingForMentor: true },
];

export const studentPosts: Post[] = [
  { id: "sp1", authorId: "s1", category: "Student learning", visibility: "Public", content: "[Student Question] Can someone explain the difference between competitive and non-competitive enzyme inhibition with a clinical example?", createdAt: "1h", likes: 14, commentsCount: 5 },
  { id: "sp2", authorId: "s4", category: "Exam preparation", visibility: "Public", content: "[Student Question] Best resources for memorising autonomic pharmacology? Boards next month 😅", createdAt: "3h", likes: 22, commentsCount: 9 },
  { id: "sp3", authorId: "s2", category: "Student learning", visibility: "Public", content: "Just finished a community pharmacy rotation — patient counseling on inhaler technique is harder than the textbook makes it look.", createdAt: "8h", likes: 18, commentsCount: 4 },
  { id: "sp4", authorId: "s11", category: "Question", visibility: "Public", content: "[Student Question] How do you mentally organise antibiotic spectra for exams?", createdAt: "1d", likes: 27, commentsCount: 11 },
  { id: "sp5", authorId: "s9", category: "Student learning", visibility: "Public", content: "Sharing my pharmacokinetics one-pager — feedback welcome.", createdAt: "2d", likes: 31, commentsCount: 6 },
  { id: "sp6", authorId: "s5", category: "Career", visibility: "Public", content: "Industrial pharmacy internship interview tips, anyone?", createdAt: "3d", likes: 12, commentsCount: 7 },
];

// ============ STUDENT CHAT CHANNELS ============
export interface StudentChannel { id: string; name: string; description: string; }
export interface ChannelMessage { id: string; channelId: string; senderId: string; content: string; time: string; }

export const studentChannels: StudentChannel[] = [
  { id: "ch1", name: "General Pharmacy Students", description: "Open chat for all pharmacy students." },
  { id: "ch2", name: "Pharmacology Help", description: "Pharmacology Q&A and study help." },
  { id: "ch3", name: "Clinical Pharmacy Discussion", description: "Clinical case learning discussions." },
  { id: "ch4", name: "Exam Preparation", description: "Tips, resources, and study groups." },
  { id: "ch5", name: "Industrial Pharmacy", description: "Manufacturing, QA/QC, regulatory chat." },
  { id: "ch6", name: "Research & Projects", description: "Final-year projects and research help." },
];

export const channelMessages: ChannelMessage[] = [
  // ch1
  { id: "cm1", channelId: "ch1", senderId: "s1", content: "Hi everyone! New here 👋", time: "09:10" },
  { id: "cm2", channelId: "ch1", senderId: "s2", content: "Welcome Aisha!", time: "09:11" },
  { id: "cm3", channelId: "ch1", senderId: "s4", content: "Anyone else doing rotations this semester?", time: "09:14" },
  { id: "cm4", channelId: "ch1", senderId: "s11", content: "Yes — community rotation. Loving it.", time: "09:16" },
  { id: "cm5", channelId: "ch1", senderId: "s9", content: "Hospital rotation here, very intense.", time: "09:18" },
  { id: "cm6", channelId: "ch1", senderId: "s2", content: "Let's share notes 📚", time: "09:20" },
  // ch2
  { id: "cm7", channelId: "ch2", senderId: "s4", content: "Quick — what's the MoA of metformin again?", time: "10:00" },
  { id: "cm8", channelId: "ch2", senderId: "s12", content: "AMPK activation, decreases hepatic gluconeogenesis.", time: "10:01" },
  { id: "cm9", channelId: "ch2", senderId: "s1", content: "Plus improves peripheral insulin sensitivity.", time: "10:02" },
  { id: "cm10", channelId: "ch2", senderId: "s9", content: "Save this — comes up every exam.", time: "10:03" },
  { id: "cm11", channelId: "ch2", senderId: "s11", content: "Anyone has a good cytochrome P450 mnemonic?", time: "10:05" },
  { id: "cm12", channelId: "ch2", senderId: "s4", content: "SICKFACES.COM is a classic one.", time: "10:07" },
  // ch3
  { id: "cm13", channelId: "ch3", senderId: "s11", content: "Case: 65y diabetic on metformin, eGFR 28. Continue?", time: "11:00" },
  { id: "cm14", channelId: "ch3", senderId: "s1", content: "No — stop metformin below 30.", time: "11:01" },
  { id: "cm15", channelId: "ch3", senderId: "s9", content: "Switch to alternative agent, monitor renal function.", time: "11:02" },
  { id: "cm16", channelId: "ch3", senderId: "s6", content: "Good case — what would you switch to?", time: "11:04" },
  { id: "cm17", channelId: "ch3", senderId: "s11", content: "DPP-4 inhibitor with renal dose adjustment.", time: "11:05" },
  { id: "cm18", channelId: "ch3", senderId: "s1", content: "Or SGLT2 if eGFR allows. Always consult guidelines.", time: "11:07" },
  // ch4
  { id: "cm19", channelId: "ch4", senderId: "s11", content: "Boards in 4 weeks — anyone forming a study group?", time: "08:30" },
  { id: "cm20", channelId: "ch4", senderId: "s3", content: "Count me in.", time: "08:32" },
  { id: "cm21", channelId: "ch4", senderId: "s9", content: "Same — let's do daily 1-hour Zoom.", time: "08:33" },
  { id: "cm22", channelId: "ch4", senderId: "s4", content: "Topic for today: autonomic pharmacology?", time: "08:35" },
  { id: "cm23", channelId: "ch4", senderId: "s11", content: "Yes! I'll share my flashcards.", time: "08:36" },
  { id: "cm24", channelId: "ch4", senderId: "s12", content: "🙌", time: "08:37" },
  // ch5
  { id: "cm25", channelId: "ch5", senderId: "s5", content: "Anyone interviewed at Aspen Pharmacare?", time: "12:00" },
  { id: "cm26", channelId: "ch5", senderId: "s8", content: "Yes — focus on GMP and validation.", time: "12:02" },
  { id: "cm27", channelId: "ch5", senderId: "s5", content: "Thanks! Any reading recs?", time: "12:03" },
  { id: "cm28", channelId: "ch5", senderId: "s8", content: "ICH Q7, Q9, Q10.", time: "12:05" },
  { id: "cm29", channelId: "ch5", senderId: "s10", content: "Also USP <1058> for equipment qualification.", time: "12:07" },
  { id: "cm30", channelId: "ch5", senderId: "s5", content: "Saved 🙏", time: "12:09" },
  // ch6
  { id: "cm31", channelId: "ch6", senderId: "s9", content: "Looking for a research mentor on antimicrobial resistance.", time: "14:00" },
  { id: "cm32", channelId: "ch6", senderId: "s12", content: "I can introduce you to my prof.", time: "14:02" },
  { id: "cm33", channelId: "ch6", senderId: "s4", content: "Doing my final-year project on PK modelling.", time: "14:05" },
  { id: "cm34", channelId: "ch6", senderId: "s1", content: "Cool — what software?", time: "14:06" },
  { id: "cm35", channelId: "ch6", senderId: "s4", content: "Monolix. Steep learning curve.", time: "14:08" },
  { id: "cm36", channelId: "ch6", senderId: "s11", content: "Sharing a systematic review template.", time: "14:10" },
];

// ============ MENTOR / STUDENT CONVERSATIONS ============
export const studentConversations: Conversation[] = [
  { id: "scv1", participantId: "s2", lastMessage: "Could you review my counseling notes?", lastTime: "11:20", unread: 1, online: true },
  { id: "scv2", participantId: "s4", lastMessage: "Thanks for the pharmacology tip!", lastTime: "Yesterday", unread: 0, online: false },
  { id: "scv3", participantId: "s11", lastMessage: "Boards study group started 🎉", lastTime: "Mon", unread: 0, online: true },
  { id: "scv4", participantId: "s1", lastMessage: "Mentor question: stewardship career path?", lastTime: "Sun", unread: 2, online: false },
];

// ============ STUDENT-FACING AI ANSWERS ============
export interface StudentAIAnswer {
  explanation: string;
  studyPoints: string[];
  example: string;
  safetyReminder: string;
  furtherReading: string[];
  confidence: "High" | "Medium" | "Low";
  sources: AISource[];
}

export const studentAnswers: Record<string, StudentAIAnswer> = {
  metformin: {
    explanation: "Metformin is a biguanide used as first-line therapy for type 2 diabetes. It primarily decreases liver glucose production and improves insulin sensitivity in muscle cells.",
    studyPoints: [
      "MoA: activates AMPK → ↓ hepatic gluconeogenesis.",
      "First-line oral agent for T2DM.",
      "Avoid if eGFR <30 (lactic acidosis risk).",
      "Common side effects: GI upset, B12 deficiency on long-term use.",
      "Take with meals to improve tolerance.",
    ],
    example: "A 55-year-old patient with newly diagnosed T2DM and eGFR 75 — metformin 500mg with breakfast, titrated up.",
    safetyReminder: "Reference support only. Do not use this answer to make patient-specific clinical decisions.",
    furtherReading: ["BNF — Antidiabetics chapter", "Goodman & Gilman — Endocrine pharmacology", "WHO Essential Medicines List"],
    confidence: "High",
    sources: [
      { title: "BNF 84 — Antidiabetics", type: "Clinical guideline", uploaded: "2025-09-12", page: "p. 712", confidence: "High" },
      { title: "WHO EML 2023", type: "Formulary", uploaded: "2025-08-20", page: "Endocrine", confidence: "Medium" },
    ],
  },
  ciprofloxacin: {
    explanation: "Ciprofloxacin is a fluoroquinolone antibiotic that inhibits bacterial DNA gyrase and topoisomerase IV.",
    studyPoints: [
      "Broad-spectrum, especially Gram-negative coverage.",
      "Absorption ↓ by antacids, dairy, iron — separate by 2h.",
      "Risk: tendinopathy, QT prolongation, photosensitivity.",
      "Increases warfarin effect — monitor INR.",
    ],
    example: "Uncomplicated UTI: ciprofloxacin 500mg PO BID × 3 days (per local guidelines).",
    safetyReminder: "Reference only. Always follow local antimicrobial stewardship guidelines.",
    furtherReading: ["BNF — Quinolones", "Sanford Guide", "Local antibiotic guidelines"],
    confidence: "High",
    sources: [
      { title: "Drug Interaction Reference 2025", type: "Interaction reference", uploaded: "2025-11-04", page: "Quinolones", confidence: "High" },
    ],
  },
  ibuprofen: {
    explanation: "Ibuprofen is a non-selective NSAID that inhibits COX-1 and COX-2, reducing prostaglandin synthesis.",
    studyPoints: [
      "Used for pain, fever, inflammation.",
      "GI, renal, and cardiovascular risks with chronic use.",
      "Avoid in 3rd trimester pregnancy and severe HF.",
      "Take with food.",
    ],
    example: "Adult mild musculoskeletal pain — ibuprofen 400mg PO TDS with food, short course.",
    safetyReminder: "Reference only. Patient-specific dosing must be confirmed clinically.",
    furtherReading: ["BNF — Analgesics", "Pharmacology textbooks (Rang & Dale)"],
    confidence: "High",
    sources: [
      { title: "BNF 84 — Analgesics", type: "Clinical guideline", uploaded: "2025-09-12", page: "p. 410", confidence: "High" },
    ],
  },
  warfarin: {
    explanation: "Warfarin is a vitamin K antagonist that inhibits VKORC1, reducing functional clotting factors II, VII, IX, X.",
    studyPoints: [
      "Narrow therapeutic index — INR monitoring is essential.",
      "Many drug and food interactions (vitamin K).",
      "Bleeding is the major risk.",
      "Reversal: vitamin K, PCC for major bleeding.",
    ],
    example: "AF patient with target INR 2–3, monitored regularly.",
    safetyReminder: "Reference only. Anticoagulation decisions must be guided by clinicians.",
    furtherReading: ["BNF — Anticoagulants", "Local anticoagulation protocol"],
    confidence: "High",
    sources: [
      { title: "BNF 84 — Anticoagulants", type: "Clinical guideline", uploaded: "2025-09-12", page: "p. 188", confidence: "High" },
    ],
  },
  pharmacokinetics: {
    explanation: "Pharmacokinetics (PK) studies what the body does to the drug: ADME — absorption, distribution, metabolism, excretion. Pharmacodynamics (PD) studies what the drug does to the body — receptor interaction, effect.",
    studyPoints: [
      "PK = ADME.",
      "PD = MoA, dose-response, efficacy, potency.",
      "Half-life (t½) determines dosing frequency.",
      "Clearance and Vd are central PK parameters.",
    ],
    example: "Aminoglycosides — narrow therapeutic index, dose by PK (Cmax/MIC) and monitor levels (PD).",
    safetyReminder: "Reference support only.",
    furtherReading: ["Rowland & Tozer — Clinical Pharmacokinetics", "Goodman & Gilman"],
    confidence: "High",
    sources: [
      { title: "Pharmacokinetics Reference", type: "Textbook", uploaded: "2025-08-01", page: "Ch. 1–4", confidence: "High" },
    ],
  },
  betalactam: {
    explanation: "Beta-lactam antibiotics (penicillins, cephalosporins, carbapenems, monobactams) inhibit bacterial cell wall synthesis by binding penicillin-binding proteins (PBPs).",
    studyPoints: [
      "Mechanism: inhibit transpeptidation → cell wall lysis.",
      "Resistance via beta-lactamase enzymes.",
      "Allergic cross-reactivity within class.",
      "Renal excretion mostly — adjust in renal impairment.",
    ],
    example: "Amoxicillin for community-acquired pneumonia per local guideline.",
    safetyReminder: "Reference only — confirm allergies before dispensing.",
    furtherReading: ["BNF — Antibacterials", "Sanford Guide"],
    confidence: "High",
    sources: [
      { title: "BNF 84 — Antibacterials", type: "Clinical guideline", uploaded: "2025-09-12", page: "p. 540", confidence: "High" },
    ],
  },
};

export const studentGenericAnswer: StudentAIAnswer = {
  explanation: "Here's a general learning-focused overview based on the indexed references.",
  studyPoints: [
    "Use authoritative sources: BNF, WHO EML, manufacturer SmPCs.",
    "Always link mechanism → effect → side effects → counseling.",
    "For exams, focus on classic indications, contraindications, and key interactions.",
  ],
  example: "Apply the framework: indication → MoA → dose → ADRs → interactions → counseling.",
  safetyReminder: "Reference support only. Do not treat as patient-specific clinical guidance.",
  furtherReading: ["BNF", "Goodman & Gilman", "Rang & Dale"],
  confidence: "Low",
  sources: [],
};

export function classifyStudentQuestion(q: string): keyof typeof studentAnswers | null {
  const t = q.toLowerCase();
  if (t.includes("beta-lactam") || t.includes("beta lactam") || t.includes("betalactam")) return "betalactam";
  if (t.includes("pharmacokinetic") || t.includes("pharmacodynamic")) return "pharmacokinetics";
  for (const k of ["metformin", "ciprofloxacin", "ibuprofen", "warfarin"] as const) if (t.includes(k)) return k;
  return null;
}

export const STUDENT_PROMPTS = [
  "Explain beta-lactam antibiotics",
  "Difference between pharmacokinetics and pharmacodynamics",
  "Counseling points for metformin",
  "Common NSAID contraindications",
  "Warfarin monitoring basics",
  "How to study pharmacology effectively",
];

// Helper to attach mode tag to history items (used by services).
export type AIMode = "pharmacist" | "student";
