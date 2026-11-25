import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { fieldError } from '@/api/client';
import { api } from '@/api/endpoints';
import { BRAND } from '@/app/brand';
import { BrandMark } from '@/app/shell';
import { useSession } from '@/lib/session';
import { Button } from '@/ui/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/ui/components/ui/field';
import { Input } from '@/ui/components/ui/input';
import { errorMessage } from '@/ui/lib/errors';

// Sign-in: one centred panel, no shell around it.

/** Only this site's own paths: an address in ?next= must never send somebody to another site after signing in. */
function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/';
}

export function SignInPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const session = useSession((s) => s.session);
  const ended = useSession((s) => s.ended);
  const start = useSession((s) => s.start);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const next = safeNext(params.get('next'));
  if (session) return <Navigate to={next} replace />;
  const passwordError = fieldError(error, 'password');
  return (
    <main className="bg-background flex min-h-svh items-center justify-center p-4">
      <form
        className="bg-card flex w-full max-w-sm flex-col gap-5 rounded-md border p-6"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (pending) return;
          setPending(true);
          setError(null);
          api.signIn({ email, password }).then(
            (s) => {
              start(s);
              void navigate(next, { replace: true });
            },
            (err: unknown) => {
              setError(err);
              setPending(false);
            },
          );
        }}
      >
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <h1 className="text-base font-semibold">Sign in to {BRAND.name}</h1>
        </div>
        {ended === 'expired' ? <p className="bg-surface-yellow text-warning rounded-md px-3 py-2 text-[13px]">You were signed out after a while away. Sign in to carry on where you were.</p> : null}
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" inputMode="email" autoComplete="username" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </Field>
        <Field data-invalid={!!passwordError}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!passwordError} />
          <FieldError>{passwordError}</FieldError>
        </Field>
        <div aria-live="assertive" className="empty:hidden">
          {error && !passwordError ? <p className="text-destructive text-[13px]">{errorMessage(error)}</p> : null}
        </div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </main>
  );
}
