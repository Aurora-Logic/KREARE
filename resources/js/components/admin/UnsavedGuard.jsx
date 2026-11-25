import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';

/**
 * Asks before leaving a form with unsaved changes: by a link, the sidebar,
 * Back, or closing the tab. Saving itself (a PUT/POST) is never stopped.
 */
export function UnsavedGuard({ dirty }) {
    const [pending, setPending] = useState(null);
    const leaving = useRef(false);

    useEffect(() => {
        const off = router.on('before', (event) => {
            const visit = event.detail.visit;
            if (!dirty || leaving.current || visit.method !== 'get') return;
            event.preventDefault();
            setPending(visit);
        });
        const unload = (e) => {
            if (!dirty) return;
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', unload);
        return () => {
            off();
            window.removeEventListener('beforeunload', unload);
        };
    }, [dirty]);

    return (
        <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
                    <AlertDialogDescription>Your changes on this page haven’t been saved. If you leave now, they are lost.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Keep editing</AlertDialogCancel>
                    <AlertDialogAction
                        variant="destructive"
                        onClick={() => {
                            leaving.current = true;
                            const visit = pending;
                            setPending(null);
                            router.visit(visit.url, { method: visit.method, data: visit.data, preserveScroll: visit.preserveScroll, replace: visit.replace });
                        }}
                    >
                        Leave
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
