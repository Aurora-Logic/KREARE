import { Link } from 'react-router';
import { buttonVariants } from '../ui/button';
import { EmptyState } from './states';

export function NotFound({ what = 'page', home = 'Back to the overview' }: { what?: string; home?: string }) {
  return (
    <EmptyState
      title={`There’s no ${what} here`}
      action={
        <Link to="/" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          {home}
        </Link>
      }
    >
      The address may be mistyped, or the {what} was removed.
    </EmptyState>
  );
}
