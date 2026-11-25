import { useEffect, useRef } from 'react';
import { useBlocker } from 'react-router';
import { ConfirmDialog } from '@/ui/components/shared/confirm-dialog';
import { hasUnsaved } from '@/ui/lib/leave-guard';

/**
 * Asks before a move away from a screen with unsaved changes. Rendered once,
 * by the shell.
 *
 * It blocks the router itself, not clicks on links: a guard that listened
 * for link clicks let the Back button, the command palette and every
 * keyboard jump walk straight past it. A change of tab (?tab=) counts as
 * leaving, since each tab holds its own draft; a search or a filter does not.
 * Closing or reloading the tab gets the browser's own warning: browsers allow
 * nothing else there.
 */
export function LeaveGuard() {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    if (!hasUnsaved()) return false;
    const tab = (search: string) => new URLSearchParams(search).get('tab');
    return currentLocation.pathname !== nextLocation.pathname || tab(currentLocation.search) !== tab(nextLocation.search);
  });
  // Confirming closes the dialog, and a closing dialog means "stay". Without
  // this, Leave was answered and then at once taken back: the dialog shut
  // and nothing moved.
  const leaving = useRef(false);
  useEffect(() => {
    const onUnload = (event: BeforeUnloadEvent) => {
      if (hasUnsaved()) event.preventDefault();
    };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, []);
  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      onOpenChange={(open) => {
        if (!open && blocker.state === 'blocked' && !leaving.current) blocker.reset();
        leaving.current = false;
      }}
      title="Leave without saving?"
      description="Your changes on this screen will be lost."
      cancelLabel="Keep editing"
      confirmLabel="Leave"
      destructive
      onConfirm={() => {
        leaving.current = true;
        blocker.proceed?.();
        return Promise.resolve();
      }}
    />
  );
}
