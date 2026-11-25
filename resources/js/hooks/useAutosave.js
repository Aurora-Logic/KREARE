import { useEffect, useRef, useCallback, useState } from 'react';

const AUTOSAVE_DELAY = 1000;

export function useAutosave(key, data, setData, enabled = true, excludeKeys = []) {
    const storageKey = `draft:${key}`;
    const [restored, setRestored] = useState(false);
    const timerRef = useRef();
    const initializedRef = useRef(false);

    useEffect(() => {
        if (!enabled || initializedRef.current) return;
        initializedRef.current = true;

        try {
            const saved = localStorage.getItem(storageKey);
            if (!saved) return;

            const parsed = JSON.parse(saved);
            const hasContent = Object.entries(parsed).some(([, value]) => {
                if (typeof value === 'string') return value.length > 0;
                if (Array.isArray(value)) return value.length > 0;
                if (typeof value === 'number') return value !== 0;
                return false;
            });

            if (hasContent) {
                for (const [field, value] of Object.entries(parsed)) {
                    if (value instanceof File) continue;
                    try { setData(field, value); } catch { /* skip unsupported fields */ }
                }
                setRestored(true);
            }
        } catch {
            localStorage.removeItem(storageKey);
        }
    }, []);

    useEffect(() => {
        if (!enabled || !initializedRef.current) return;
        if (timerRef.current) clearTimeout(timerRef.current);

        timerRef.current = setTimeout(() => {
            try {
                const serializable = {};
                for (const [k, v] of Object.entries(data)) {
                    if (excludeKeys.includes(k)) continue;
                    if (v instanceof File) continue;
                    if (Array.isArray(v) && v.some((item) => item instanceof File)) continue;
                    serializable[k] = v;
                }
                localStorage.setItem(storageKey, JSON.stringify(serializable));
            } catch { /* storage full */ }
        }, AUTOSAVE_DELAY);

        return () => { if (timerRef.current) clearTimeout(timerRef.current); };
    }, [data, enabled, storageKey]);

    const clearDraft = useCallback(() => {
        localStorage.removeItem(storageKey);
        setRestored(false);
    }, [storageKey]);

    const dismissDraft = useCallback(() => {
        setRestored(false);
    }, []);

    return { restored, clearDraft, dismissDraft };
}
