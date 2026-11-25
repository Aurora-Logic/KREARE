import { lazy, Suspense } from 'react';
import { useUi } from '@/lib/ui-store';

// The palette's code (cmdk and the lists) downloads the first time it is
// pointed at or opened, not with the first page.

const load = () => import('./palette-body');
const Body = lazy(load);

export function preloadPalette() {
  void load();
}

export function CommandPalette() {
  const open = useUi((s) => s.paletteOpen);
  if (!open) return null;
  return (
    <Suspense fallback={null}>
      <Body />
    </Suspense>
  );
}
