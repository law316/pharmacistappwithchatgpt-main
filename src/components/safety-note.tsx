import { ShieldAlert } from "lucide-react";

export function SafetyNote({ children, variant = "info" }: { children: React.ReactNode; variant?: "info" | "warn" }) {
  const styles = variant === "warn"
    ? "bg-warning/10 border-warning/40 text-foreground"
    : "bg-primary-soft border-primary/30 text-foreground";
  return (
    <div className={`flex gap-3 items-start rounded-lg border p-3 text-sm ${styles}`}>
      <ShieldAlert className="w-4 h-4 mt-0.5 text-primary shrink-0" />
      <div>{children}</div>
    </div>
  );
}
