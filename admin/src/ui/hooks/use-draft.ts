import { useMemo, useState } from 'react';
import { useLeaveGuard } from '../lib/leave-guard';

/**
 * A form edited as a draft and saved with a button. Saving on every
 * keystroke meant a request per letter, no way to back out, and nothing to
 * tell the reader whether what they see is stored.
 *
 * Only the fields actually changed are sent (`patch`), so a value somebody
 * else saved meanwhile is never overwritten by this draft's older copy of
 * it. While the draft differs from what is saved, leaving the screen asks
 * first.
 */
export function useDraft<T extends object>(saved: T | undefined) {
  const [edits, setEdits] = useState<Partial<T>>({});
  const value = useMemo(() => ({ ...saved, ...edits }) as T, [saved, edits]);
  const changed = saved ? (Object.keys(edits) as (keyof T)[]).filter((key) => JSON.stringify(edits[key]) !== JSON.stringify(saved[key])) : [];
  const dirty = changed.length > 0;
  useLeaveGuard(dirty);
  return {
    value,
    dirty,
    /** The changed fields only: what to send. */
    patch: Object.fromEntries(changed.map((key) => [key, edits[key]])) as Partial<T>,
    set: (next: Partial<T>) => setEdits((current) => ({ ...current, ...next })),
    reset: () => setEdits({}),
  };
}
