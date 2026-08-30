import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { messagingService } from "./services";
import { useAuth } from "./auth-context";

export const ACTIVE_CONV_KEY = "activeConversationId";

export function useStartConversation() {
  const { user, authed } = useAuth();
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start(otherUserId: number | string | undefined | null) {
    setError(null);
    if (!authed || !user) {
      navigate({ to: "/login" });
      return;
    }
    const otherId = Number(otherUserId);
    if (!otherId || Number.isNaN(otherId)) {
      setError("Could not start conversation.");
      return;
    }
    setStarting(true);
    try {
      const conv: any = await messagingService.startConversation(user.userId, otherId);
      const convId = conv?.conversationId ?? conv?.id;
      if (convId) {
        try { localStorage.setItem(ACTIVE_CONV_KEY, String(convId)); } catch {}
      }
      navigate({ to: "/messages" });
    } catch (e: any) {
      setError(e?.message || "Could not start conversation.");
    } finally {
      setStarting(false);
    }
  }

  return { start, starting, error };
}
