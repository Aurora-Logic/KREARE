import type { ReactNode } from 'react';
import { ArrowClockwiseIcon, CloudSlashIcon } from '@phosphor-icons/react';
import { errorMessage } from '../../lib/errors';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import { cn } from '../../lib/utils';

// The three states every list and page has besides "here it is": waiting,
// nothing yet, and failed. Each says what to do next.

export function EmptyState({ icon, title, children, action, className }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 rounded-md border border-dashed px-6 py-10 text-center', className)}>
      {icon ? <span className="text-muted-foreground [&_svg]:size-6">{icon}</span> : null}
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-sm font-medium text-balance">{title}</p>
        {children ? <div className="text-muted-foreground text-[13px] text-balance">{children}</div> : null}
      </div>
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'This didn’t load', className, compact }: { error: unknown; onRetry?: () => void; title?: string; className?: string; compact?: boolean }) {
  return (
    <div role="alert" className={cn('bg-surface-red/60 flex flex-col items-start gap-3 rounded-md border border-[color-mix(in_oklab,var(--destructive)_25%,transparent)] p-4', compact ? 'p-3' : 'sm:flex-row sm:items-center', className)}>
      <CloudSlashIcon className="text-destructive size-5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-muted-foreground text-[13px]">{errorMessage(error)}</p>
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <ArrowClockwiseIcon data-icon="inline-start" />
          Try again
        </Button>
      ) : null}
    </div>
  );
}

/** A table's shape while its rows load: invisible for the first 150ms, so a fast answer never flickers. */
export function TableSkeleton({ rows = 8, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div role="status" aria-label="Loading" className="delayed-in overflow-hidden rounded-md border">
      <div className="bg-muted/40 flex h-9 items-center gap-6 border-b px-3">
        {Array.from({ length: columns }, (_, i) => (
          <Skeleton key={i} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex h-11 items-center gap-6 border-b px-3 last:border-b-0">
          {Array.from({ length: columns }, (_, i) => (
            <Skeleton key={i} className={cn('h-3 flex-1', i === 0 && 'flex-[2]')} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function BlockSkeleton({ className }: { className?: string }) {
  return <Skeleton role="status" aria-label="Loading" className={cn('delayed-in', className)} />;
}
