import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles, BookOpen, Users, MessageSquare, FileText, Stethoscope, ArrowRight,
  ShieldCheck, CheckCircle2, Briefcase, HeartPulse, Pill, Layers, Phone,
} from "lucide-react";
import { useEffect, useState } from "react";
import heroPharmacist from "@/assets/hero-pharmacist.jpg";
import heroCounsel from "@/assets/hero-counsel.jpg";
import heroTeam from "@/assets/hero-team.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pharmacist Assistant — Professional Medical & Pharmacist Reference" },
      { name: "description", content: "A professional reference and collaboration environment built for modern pharmacy practice — trusted references, pharmacist community, and client-service tools." },
      { property: "og:title", content: "Pharmacist Assistant — Professional Reference Support" },
      { property: "og:description", content: "Trusted reference support, pharmacist collaboration, and client-service tools for modern African pharmacy practice." },
      { property: "og:image", content: heroPharmacist },
    ],
  }),
  component: Landing,
});

const heroImages = [heroPharmacist, heroCounsel, heroTeam];

function Landing() {
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % heroImages.length), 4500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-30 bg-background/85 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg gradient-hero text-primary-foreground flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </div>
            <span className="font-semibold">Pharmacist Assistant</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#reference" className="hover:text-foreground">Reference</a>
            <a href="#community" className="hover:text-foreground">Community</a>
            <a href="#tools" className="hover:text-foreground">Practice tools</a>
            <a href="#service" className="hover:text-foreground">Service clients</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="text-sm px-3 py-2 rounded-md hover:bg-secondary">Login</Link>
            <Link to="/register" className="text-sm px-3 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90">Create Account</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-soft -z-10" />
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-soft border border-primary/20 text-xs text-foreground mb-5">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Built for modern African pharmacy practice
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-[1.1]">
              Professional Reference Support for Modern Pharmacy Practice
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-xl">
              Access trusted pharmacist references, professional knowledge support, peer collaboration,
              and client service tools in one environment built for modern African healthcare practice.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90">
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#reference" className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-card border border-border font-medium hover:bg-secondary">
                Explore Platform
              </a>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-2 text-sm text-muted-foreground max-w-md">
              {["Trusted reference support", "Pharmacist-only network", "Private collaboration", "Client service workspace"].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> {t}</li>
              ))}
            </ul>
          </div>

          {/* Premium animated visual */}
          <div className="relative h-[420px] md:h-[480px]">
            <div className="absolute inset-0 rounded-3xl overflow-hidden border border-border shadow-2xl bg-card">
              {heroImages.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt="Pharmacy practice"
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${i === slide ? "opacity-100" : "opacity-0"}`}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />
            </div>

            {/* Floating reference card */}
            <div className="absolute -left-4 bottom-8 md:left-6 md:bottom-10 w-64 rounded-xl border border-border bg-card/95 backdrop-blur shadow-xl p-3 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
                <BookOpen className="w-3.5 h-3.5 text-primary" /> Reference response
              </div>
              <div className="text-sm font-medium text-foreground">Metformin — counseling points</div>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">Take with meals, monitor renal function, check B12 on long-term use, hold before contrast imaging per protocol.</p>
              <div className="mt-2 flex gap-1.5 text-[10px]">
                <span className="px-2 py-0.5 rounded-full bg-primary-soft text-primary">BNF 84</span>
                <span className="px-2 py-0.5 rounded-full bg-primary-soft text-primary">SmPC</span>
                <span className="px-2 py-0.5 rounded-full bg-primary-soft text-primary">WHO EML</span>
              </div>
            </div>

            {/* Floating community card */}
            <div className="absolute -right-2 top-6 md:right-6 md:top-10 w-56 rounded-xl border border-border bg-card/95 backdrop-blur shadow-xl p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
                <Users className="w-3.5 h-3.5 text-primary" /> Pharmacist network
              </div>
              <div className="flex -space-x-2">
                {[heroCounsel, heroTeam, heroPharmacist].map((s, i) => (
                  <img key={i} src={s} className="w-8 h-8 rounded-full ring-2 ring-card object-cover" alt="" />
                ))}
              </div>
              <div className="text-xs text-muted-foreground mt-2">3,200+ pharmacists collaborating across Africa</div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted Reference Support */}
      <Section id="reference" eyebrow="Trusted Reference Support"
        title="Reference-supported responses from materials you trust"
        text="Search across uploaded books, professional materials, and trusted pharmacy knowledge sources — every response is structured, cited, and pharmacy-aware.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card icon={BookOpen} title="Cited responses" text="Each answer shows trusted sources, page references, and confidence level." />
          <Card icon={FileText} title="Your reference library" text="Upload books and reference materials — answers are powered by your trusted sources." />
          <Card icon={Pill} title="Drug & interaction support" text="Look up medicines and check interactions for safer counselling." />
          <Card icon={ShieldCheck} title="Safety-first by design" text="Reference support only — never replaces clinical judgement, prescribing, or diagnosis." />
        </div>
      </Section>

      {/* Built for Pharmacists */}
      <section className="py-16 md:py-20 bg-secondary/40 border-y border-border">
        <div className="max-w-6xl mx-auto px-4 md:px-6 grid md:grid-cols-2 gap-10 items-center">
          <div className="rounded-2xl overflow-hidden border border-border shadow-xl">
            <img src={heroCounsel} alt="Pharmacist counselling patient" className="w-full h-full object-cover" loading="lazy" />
          </div>
          <div>
            <Eyebrow>Built for Pharmacists</Eyebrow>
            <h2 className="text-3xl font-bold mt-2">A professional environment that understands pharmacy practice</h2>
            <p className="mt-3 text-muted-foreground">From community pharmacy to hospital practice, every workflow is designed around the realities of African pharmacy — verification, counselling, formulary, and patient communication.</p>
            <ul className="mt-5 space-y-2 text-sm">
              {["Verified pharmacist profiles", "Specialization & organization context", "Practice-grade safety language", "Locally relevant clinical context"].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> {t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pharmacy Community */}
      <Section id="community" eyebrow="Pharmacy Community"
        title="Collaborate with pharmacists across Africa"
        text="Share cases, ask peers, and grow a credible professional network — privately, professionally, and with clinical etiquette built-in.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card icon={Users} title="Pharmacist directory" text="Discover and connect with verified pharmacists by specialization and location." />
          <Card icon={MessageSquare} title="Private messaging" text="One-to-one professional conversations with safety reminders built in." />
          <Card icon={Layers} title="Community feed" text="Share updates, ask questions, and discuss real-world pharmacy cases." />
        </div>
      </Section>

      {/* Practice Tools */}
      <Section id="tools" eyebrow="Practice Tools"
        title="Practical decision-support, not just answers"
        text="Drug lookup, interaction checking, saved references, and search history — the daily tools of modern pharmacy practice.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card icon={Pill} title="Drug lookup" text="Quickly find structured medicine information." />
          <Card icon={HeartPulse} title="Interaction checker" text="Screen multi-drug regimens for safer review." />
          <Card icon={BookOpen} title="Saved references" text="Keep a personal library of answers you trust." />
          <Card icon={Sparkles} title="Reference history" text="Trace every prior query for audit and learning." />
        </div>
      </Section>

      {/* Service Clients / Telehealth-ready */}
      <section id="service" className="py-16 md:py-20 bg-secondary/40 border-y border-border">
        <div className="max-w-6xl mx-auto px-4 md:px-6 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <Eyebrow>Service Clients</Eyebrow>
            <h2 className="text-3xl font-bold mt-2">A telehealth-ready pharmacist workspace</h2>
            <p className="mt-3 text-muted-foreground">
              Manage client requests, scheduled consultations, professional communication, earnings, and withdrawals from one polished workspace —
              prepared for pharmacist-led client support and future telehealth workflows.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <Mini icon={Briefcase} label="Client management" />
              <Mini icon={Phone} label="Scheduled calls" />
              <Mini icon={MessageSquare} label="Client chat" />
              <Mini icon={ShieldCheck} label="Earnings & payouts" />
            </div>
            <div className="mt-6">
              <Link to="/register" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-primary-foreground font-medium">
                Join as a pharmacist <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden border border-border shadow-xl">
            <img src={heroTeam} alt="Pharmacist team collaborating" className="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold">Practical reference support for modern pharmacy practice</h2>
          <p className="mt-3 text-muted-foreground">Join a professional pharmacist environment built around your books, your network, and your clients.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="px-6 py-3 rounded-md bg-primary text-primary-foreground font-medium">Get Started</Link>
            <Link to="/login" className="px-6 py-3 rounded-md bg-card border border-border font-medium">Login</Link>
          </div>
          <p className="mt-6 text-xs text-muted-foreground max-w-2xl mx-auto">
            Pharmacist Assistant provides reference support only. It does not diagnose, prescribe, or replace professional clinical judgement. Always verify with official product information and local formulary.
          </p>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border">
        © {new Date().getFullYear()} Pharmacist Assistant
      </footer>
    </div>
  );
}

function Section({ id, eyebrow, title, text, children }: { id?: string; eyebrow: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <section id={id} className="py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-3xl font-bold mt-2 max-w-3xl">{title}</h2>
        <p className="mt-3 text-muted-foreground max-w-2xl">{text}</p>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <div className="text-xs font-semibold uppercase tracking-wider text-primary">{children}</div>;
}

function Card({ icon: Icon, title, text }: { icon: any; title: string; text: string }) {
  return (
    <div className="rounded-xl bg-card border border-border p-5 hover:shadow-md transition">
      <div className="w-10 h-10 rounded-lg bg-primary-soft text-primary flex items-center justify-center mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1">{text}</p>
    </div>
  );
}

function Mini({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-card border border-border px-3 py-2">
      <Icon className="w-4 h-4 text-primary" /> <span>{label}</span>
    </div>
  );
}
