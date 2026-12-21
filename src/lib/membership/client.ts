import { INVITE_STORAGE_KEY } from "./constants";

export function rememberInviteFromSearch(search: string): void {
  const code = new URLSearchParams(search).get("invite");
  if (code) localStorage.setItem(INVITE_STORAGE_KEY, code);
}

export function storedInviteCode(): string | null {
  return localStorage.getItem(INVITE_STORAGE_KEY);
}

export function clearStoredInvite(): void {
  localStorage.removeItem(INVITE_STORAGE_KEY);
}

export async function claimStoredInvite(): Promise<void> {
  const code = storedInviteCode();
  if (!code) return;
  const res = await fetch("/api/invite", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  if (res.ok || res.status === 409) clearStoredInvite();
}
