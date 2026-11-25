import { create } from 'zustand';
import type { Session } from '@/api/types';

// The signed-in session, held in memory only. The server keeps the session in
// an HttpOnly cookie, so on load the panel asks who is signed in (App.tsx)
// rather than reading anything from browser storage.

interface SessionState {
  session: Session | null;
  /** 'checking' until the first answer about the cookie arrives. */
  status: 'checking' | 'ready';
  /** Why the last session ended, for the sign-in page to say. */
  ended: 'expired' | 'signed_out' | null;
  start: (s: Session) => void;
  end: (why: 'expired' | 'signed_out' | null) => void;
}

export const useSession = create<SessionState>((set) => ({
  session: null,
  status: 'checking',
  ended: null,
  start: (s) => set({ session: s, status: 'ready', ended: null }),
  end: (why) => set({ session: null, status: 'ready', ended: why }),
}));

export function useCurrentSession(): Session {
  const s = useSession((x) => x.session);
  if (!s) throw new Error('useCurrentSession outside a signed-in screen');
  return s;
}

/** Whether the signed-in role holds a permission ("a|b" for either). The server checks again on every request. */
export function hasPermission(session: Session | null, permission: string): boolean {
  const held = session?.permissions ?? [];
  if (held.includes('*')) return true;
  return permission.split('|').some((p) => held.includes(p));
}

export function useCan(permission: string): boolean {
  return useSession((s) => hasPermission(s.session, permission));
}

/** The words shown on a control the role may not use. The control stays visible, disabled: hidden, nobody learns it exists or whom to ask. */
export const NOT_YOUR_ROLE = 'Your role can’t do this. Ask an admin.';
