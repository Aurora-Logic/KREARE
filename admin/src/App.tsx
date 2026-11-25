import { useEffect, type ReactNode } from 'react';
import { createBrowserRouter, createRoutesFromElements, Navigate, Outlet, Route, RouterProvider, useLocation, useNavigate } from 'react-router';
import { ApiError, whenUnauthorised } from '@/api/client';
import { api } from '@/api/endpoints';
import { queryClient } from '@/api/queries';
import { CareersPage, ClientsPage, DisciplinesPage, EnquiriesPage, EnquiryPage, FaqsPage, HomePage, SectionPage, SectionsPage, SeoPage, ServicesPage, SettingsPage, SignInPage, TalentPage } from '@/app/routes';
import { AppShell } from '@/app/shell';
import { useSession } from '@/lib/session';
import { NotFound } from '@/ui/components/shared/not-found';

// On load the panel asks the server who is signed in (the session is a
// cookie the page cannot read). Signed out, every address leads to sign-in
// and comes back after. When the server says the session has ended, the
// cache is dropped, so nothing from the last session is shown to the next.

function SessionWatch() {
  const navigate = useNavigate();
  const end = useSession((s) => s.end);
  const start = useSession((s) => s.start);
  useEffect(() => {
    api.getSession().then(start, (e: unknown) => end(e instanceof ApiError && e.code === 'session_expired' ? 'expired' : null));
    whenUnauthorised((code) => {
      end(code === 'session_expired' ? 'expired' : 'signed_out');
      queryClient.clear();
      const next = window.location.pathname + window.location.search;
      void navigate(`/sign-in?next=${encodeURIComponent(next)}`, { replace: true });
    });
  }, [navigate, end, start]);
  return null;
}

function RequireSession({ children }: { children: ReactNode }) {
  const signedIn = useSession((s) => s.session !== null);
  const status = useSession((s) => s.status);
  const location = useLocation();
  if (status === 'checking') return <div role="status" aria-label="Loading" className="bg-background min-h-svh" />;
  if (!signedIn) return <Navigate to={`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return children;
}

function Root() {
  return (
    <>
      <SessionWatch />
      <Outlet />
    </>
  );
}

// A data router (not <BrowserRouter>): the leave guard's useBlocker needs one.
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Root />}>
      <Route path="/sign-in" element={<SignInPage />} />
      <Route
        element={
          <RequireSession>
            <AppShell />
          </RequireSession>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="enquiries" element={<EnquiriesPage />} />
        <Route path="enquiries/:id" element={<EnquiryPage />} />
        <Route path="page" element={<SectionsPage />} />
        <Route path="page/:key" element={<SectionPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="disciplines" element={<DisciplinesPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="talent" element={<TalentPage />} />
        <Route path="faqs" element={<FaqsPage />} />
        <Route path="careers" element={<CareersPage />} />
        <Route path="seo" element={<SeoPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFound home="Back to Home" />} />
      </Route>
    </Route>,
  ),
  { basename: '/admin' },
);

export default function App() {
  return <RouterProvider router={router} />;
}
