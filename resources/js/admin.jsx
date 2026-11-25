import { createInertiaApp, router } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { toast } from 'sonner';

const errorMessages = {
    409: 'This action conflicts with another request. Please try again.',
    419: 'Your session has expired. Please refresh the page.',
    422: 'Please check the form for errors.',
    429: 'Too many requests. Please wait a moment and try again.',
    500: 'Something went wrong on our end. Please try again later.',
    503: 'Service is temporarily unavailable. Please try again later.',
};

router.on('error', (event) => {
    const status = event.detail?.visit?.response?.status;
    if (status && errorMessages[status]) {
        toast.error(errorMessages[status]);
    } else if (status >= 400) {
        toast.error(`Request failed (${status}). Please try again.`);
    }
});

router.on('invalid', (event) => {
    event.preventDefault();
    const status = event.detail?.response?.status;
    if (status && errorMessages[status]) {
        toast.error(errorMessages[status]);
    } else {
        toast.error('An unexpected error occurred. Please try again.');
    }
});

createInertiaApp({
    // The template read window.__page, which Inertia 3 does not set, so every
    // title ended in "- Admin". The name comes from the root page instead.
    title: (title) => {
        const name = document.querySelector('meta[name="app-name"]')?.content || 'Admin';
        return title ? `${title} · ${name}` : name;
    },
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx', { eager: true });
        const page = pages[`./Pages/${name}.jsx`];
        if (!page) {
            console.error(`Page not found: ${name}. Available:`, Object.keys(pages));
            throw new Error(`Page component "${name}" not found.`);
        }
        return page;
    },
    setup({ el, App, props }) {
        createRoot(el).render(
            <TooltipProvider>
                <App {...props} />
            </TooltipProvider>
        );
    },
}).catch((err) => {
    console.error('Inertia app failed to initialize:', err);
    const el = document.getElementById('app');
    if (el) {
        el.innerHTML = `<div style="padding:2rem;color:red;font-family:monospace"><h2>App Error</h2><pre>${err.message}\n${err.stack}</pre></div>`;
    }
});
