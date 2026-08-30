import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout, Field } from "./login";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot password — Pharmacist Assistant" }] }),
  component: ForgotPage,
});

function ForgotPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <AuthLayout title="Forgot password" subtitle="We'll send a reset link to your email">
      {sent ? (
        <div className="text-sm text-foreground">
          If an account exists for <span className="font-medium">{email}</span>, a reset link has been sent.
          <div className="mt-4"><Link to="/login" className="text-primary hover:underline">Back to login</Link></div>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
          <Field label="Email" type="email" value={email} onChange={setEmail} required />
          <button className="w-full py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90">Send reset link</button>
          <div className="text-sm text-muted-foreground text-center">
            <Link to="/login" className="text-primary hover:underline">Back to login</Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
