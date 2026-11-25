import { useEffect } from 'react';

// Unsaved edits are not thrown away without a word. A screen with changes
// not yet saved registers itself here; the shell's LeaveGuard then asks
// before any move to another screen, and the browser warns before the tab
// closes or reloads.

let unsaved = 0;

/** Marks the screen as holding unsaved changes while `dirty` is true. */
export function useLeaveGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    unsaved += 1;
    return () => {
      unsaved -= 1;
    };
  }, [dirty]);
}

export function hasUnsaved(): boolean {
  return unsaved > 0;
}
