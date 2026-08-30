import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/lib/app-shell";
import { pharmacists } from "@/lib/mock-data";
import { Settings, Users, Flag, ShieldCheck } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Settings — Pharmacist Assistant" }] }),
  component: Admin,
});

const AI_RULES = [
  "Always show references",
  "Always show safety disclaimer",
  "Refuse diagnosis or prescription requests",
  "Ask for clarification when question is vague",
  "Show confidence level",
  "Show source date",
  "Warn when source is outdated",
  "Never present AI answer as final clinical instruction",
];

function Admin() {
  const [disclaimer, setDisclaimer] = useState("Pharmacist Assistant provides reference support only. It does not diagnose, prescribe, or replace professional clinical judgement.");
  return (
    <AppShell>
      <div className="space-y-5">
        <h1 className="text-2xl font-semibold flex items-center gap-2"><Settings className="w-5 h-5" /> Admin Settings</h1>

        <div className="grid md:grid-cols-2 gap-4">
          <Card title="Organization profile">
            <Input label="Organization name" defaultValue="Pharmacist Assistant Africa" />
            <Input label="Primary admin email" defaultValue="admin@pharmacist-assistant.org" />
            <Input label="Country" defaultValue="Nigeria" />
          </Card>

          <Card title="Knowledge base update settings">
            <Toggle label="Auto re-index on document upload" defaultChecked />
            <Toggle label="Notify admins on indexing failure" defaultChecked />
            <Toggle label="Allow contributors to upload" />
          </Card>

          <Card title="Source trust rules">
            {["Official guideline", "Manufacturer document", "Peer-reviewed source", "Internal pharmacy note"].map((r) => (
              <Toggle key={r} label={r} defaultChecked />
            ))}
          </Card>

          <Card title="AI behavior rules">
            {AI_RULES.map((r) => <Toggle key={r} label={r} defaultChecked />)}
          </Card>

          <Card title="Safety disclaimer editor" full>
            <textarea value={disclaimer} onChange={(e) => setDisclaimer(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-md bg-secondary outline-none text-sm" />
          </Card>

          <Card title="Community moderation settings" full>
            <Toggle label="Hold posts mentioning patient identifiers for review" defaultChecked />
            <Toggle label="Auto-flag clinical advice without disclaimer" defaultChecked />
            <Input label="Blocked words (comma separated)" defaultValue="patient name, ID number" />
          </Card>
        </div>

        <Card title="User management" full>
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground bg-secondary">
              <tr><th className="text-left p-2">Name</th><th className="text-left p-2">Role</th><th className="text-left p-2">Country</th><th className="text-left p-2">Verified</th><th></th></tr>
            </thead>
            <tbody>
              {pharmacists.slice(0, 8).map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="p-2 flex items-center gap-2"><img src={p.avatar} className="w-7 h-7 rounded-full" alt="" /> {p.name}</td>
                  <td className="p-2">{p.role}</td>
                  <td className="p-2">{p.country}</td>
                  <td className="p-2">{p.verified ? <span className="text-xs text-primary inline-flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Verified</span> : <span className="text-xs text-muted-foreground">Pending</span>}</td>
                  <td className="p-2 text-right"><button className="text-xs px-2 py-1 rounded hover:bg-secondary">Manage</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="grid md:grid-cols-2 gap-4">
          <Card title="Reported posts"><ReportItem text="Post #p3 reported for misinformation" /><ReportItem text="Post #p6 reported for off-topic" /></Card>
          <Card title="Reported users"><ReportItem text="User Joseph M. reported for spam" /></Card>
        </div>
      </div>
    </AppShell>
  );
}

function Card({ title, children, full }: { title: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={`rounded-xl bg-card border border-border p-5 space-y-3 ${full ? "md:col-span-2" : ""}`}>
      <h2 className="font-medium flex items-center gap-2"><Users className="w-4 h-4 text-primary" />{title}</h2>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
function Input({ label, defaultValue }: { label: string; defaultValue?: string }) {
  return <label className="block text-sm"><span className="font-medium">{label}</span><input defaultValue={defaultValue} className="mt-1 w-full px-3 py-2 rounded-md bg-secondary outline-none" /></label>;
}
function Toggle({ label, defaultChecked }: { label: string; defaultChecked?: boolean }) {
  return <label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked={defaultChecked} /> {label}</label>;
}
function ReportItem({ text }: { text: string }) {
  return <div className="flex items-center justify-between text-sm border-b border-border pb-2"><span className="flex items-center gap-2"><Flag className="w-3.5 h-3.5 text-destructive" /> {text}</span><button className="text-xs px-2 py-1 rounded hover:bg-secondary">Review</button></div>;
}
