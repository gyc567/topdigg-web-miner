import { useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { claimStoredInvite, rememberInviteFromSearch } from "@/lib/membership/client";

export function InviteClaimer() {
  const { data: session } = useSession();

  useEffect(() => {
    rememberInviteFromSearch(window.location.search);
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    claimStoredInvite().catch(() => undefined);
  }, [session?.user]);

  return null;
}
