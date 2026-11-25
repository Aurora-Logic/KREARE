import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/ui/components/ui/dialog';
import { Kbd } from '@/ui/components/ui/kbd';
import { hasPermission, useSession } from '@/lib/session';
import { useUi } from '@/lib/ui-store';
import { ALL_ITEMS } from './nav';

// The keyboard: ⌘K (or Ctrl K, or /) opens the palette, ? lists every
// shortcut, and "g" then a letter jumps to a screen, the way Gmail and Linear
// do it. None of them fire while typing in a field.

export function typing(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.getAttribute('role') === 'combobox');
}

export function useGlobalKeys() {
  const navigate = useNavigate();
  const setPalette = useUi((s) => s.setPalette);
  const setShortcuts = useUi((s) => s.setShortcuts);
  const leader = useRef(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette(!useUi.getState().paletteOpen);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || e.defaultPrevented) return;
      // An open dialog or sheet owns the keyboard. Not "any role=dialog": Base UI's
      // toasts carry that role too, and a toast must not switch shortcuts off.
      if (document.querySelector('[data-slot="dialog-content"], [data-slot="sheet-content"], [role="alertdialog"]')) return;
      if (e.key === '/') {
        e.preventDefault();
        setPalette(true);
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcuts(true);
      } else if (e.key === 'g') {
        leader.current = Date.now();
      } else if (Date.now() - leader.current < 1200) {
        // A jump goes only where the sidebar would: a role without a screen has no key for it.
        const session = useSession.getState().session;
        const item = ALL_ITEMS.find((i) => i.jump === e.key && (!i.permission || hasPermission(session, i.permission)));
        leader.current = 0;
        if (item) {
          e.preventDefault();
          void navigate(item.path);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, setPalette, setShortcuts]);
}

const GENERAL: [string[], string][] = [
  [['⌘', 'K'], 'Search and run actions'],
  [['n'], 'New record, on a list'],
  [['/'], 'Search and jump anywhere'],
  [['?'], 'This list'],
  [['Esc'], 'Close a dialog or menu'],
];

export function ShortcutSheet() {
  const open = useUi((s) => s.shortcutsOpen);
  const setOpen = useUi((s) => s.setShortcuts);
  const session = useSession((s) => s.session);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="surface-instant sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>They work anywhere except while typing in a field.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-2">
          <section className="flex flex-col gap-2">
            <h2 className="text-muted-foreground text-xs font-medium">General</h2>
            <dl className="flex flex-col gap-1.5 text-[13px]">
              {GENERAL.map(([k, label]) => (
                <div key={label + k.join('')} className="flex items-center justify-between gap-3">
                  <dt>{label}</dt>
                  <dd className="flex gap-1">
                    {k.map((x) => (
                      <Kbd key={x}>{x}</Kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-muted-foreground text-xs font-medium">Go to</h2>
            <dl className="flex flex-col gap-1.5 text-[13px]">
              {ALL_ITEMS.filter((i) => i.jump && (!i.permission || hasPermission(session, i.permission))).map((i) => (
                <div key={i.path} className="flex items-center justify-between gap-3">
                  <dt>{i.label}</dt>
                  <dd className="flex gap-1">
                    <Kbd>g</Kbd>
                    <Kbd>{i.jump}</Kbd>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** A single-key shortcut for one screen ("n" for new), off while typing or while a dialog is open. */
export function useKey(key: string, fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== key || e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || e.defaultPrevented) return;
      if (document.querySelector('[data-slot="dialog-content"], [data-slot="sheet-content"], [role="alertdialog"], [role="menu"]')) return;
      e.preventDefault();
      ref.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [key]);
}
