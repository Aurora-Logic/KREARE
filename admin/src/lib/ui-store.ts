import { useEffect } from 'react';
import { create } from 'zustand';

// Interface state shared across the shell: which surfaces are open, and the
// name of the record a detail page shows (for the breadcrumb).

interface UiState {
  paletteOpen: boolean;
  shortcutsOpen: boolean;
  record: string | null;
  setPalette: (open: boolean) => void;
  setShortcuts: (open: boolean) => void;
  setRecord: (name: string | null) => void;
}

export const useUi = create<UiState>((set) => ({
  paletteOpen: false,
  shortcutsOpen: false,
  record: null,
  setPalette: (open) => set({ paletteOpen: open }),
  setShortcuts: (open) => set({ shortcutsOpen: open }),
  setRecord: (record) => set({ record }),
}));

/** Names this page's record in the breadcrumb ("Orders / SH-1064"). */
export function useRecordCrumb(name: string | null | undefined) {
  const setRecord = useUi((s) => s.setRecord);
  useEffect(() => {
    setRecord(name ?? null);
    return () => setRecord(null);
  }, [name, setRecord]);
}
