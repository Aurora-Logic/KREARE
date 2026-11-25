import { useRef, useCallback } from 'react';

export function useDebouncedCallback(callback, delay = 300) {
    const timerRef = useRef();

    return useCallback((...args) => {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => callback(...args), delay);
    }, [callback, delay]);
}
