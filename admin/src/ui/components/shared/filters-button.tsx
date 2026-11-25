import { useState, type ReactNode } from 'react';
import { FunnelIcon, FunnelXIcon, XIcon } from '@phosphor-icons/react';
import { Button } from '../ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { useIsMobile } from '../../hooks/use-mobile';
import { cn } from '../../lib/utils';

/**
 * A screen's filters behind one quiet button, so its toolbar stays one row.
 *
 * "Filters", with how many are on ("Filters · 2", lightly tinted); it opens
 * a small panel (a bottom sheet on a phone) holding the filter fields, with
 * "Clear filters" and "Done". The filters that are on also show as small
 * removable chips under the toolbar (`FilterChips`), so nothing hides.
 */
export function FiltersButton({ count, onClear, children, className }: { count: number; onClear: () => void; children: ReactNode; className?: string }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const trigger = (onClick?: () => void) => (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      aria-label={count > 0 ? `Filters, ${String(count)} on` : 'Filters'}
      className={cn(count > 0 && 'border-primary/30 bg-primary/5 dark:bg-primary/15', className)}
    >
      <FunnelIcon data-icon="inline-start" />
      Filters
      {count > 0 ? <span className="text-muted-foreground tabular-nums">· {count}</span> : null}
    </Button>
  );
  const body = (
    <div className="flex flex-col gap-3">
      {children}
      <div className="flex items-center justify-between gap-2 border-t pt-3">
        <Button variant="clear" size="sm" disabled={count === 0} onClick={onClear}>
          <FunnelXIcon data-icon="inline-start" />
          Clear filters
        </Button>
        <Button
          size="sm"
          onClick={() => {
            setOpen(false);
          }}
        >
          Done
        </Button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {trigger(() => {
          setOpen(true);
        })}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="bottom" className="max-h-[92dvh] gap-0">
            <SheetHeader className="shrink-0 border-b">
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="min-h-0 overflow-y-auto p-4">{body}</div>
          </SheetContent>
        </Sheet>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={trigger()} />
      <PopoverContent align="end" className="w-72 gap-0 p-3">
        {body}
      </PopoverContent>
    </Popover>
  );
}

export interface ActiveFilter {
  key: string;
  /** As the chip says it: "Designer: Aanya", "Unpaid". */
  label: string;
  onRemove: () => void;
}

/** The filters that are on, each a chip that takes itself off. Nothing when none are. */
export function FilterChips({ filters, onClearAll, className }: { filters: readonly ActiveFilter[]; onClearAll?: () => void; className?: string }) {
  if (filters.length === 0) return null;
  return (
    <div role="group" aria-label="Filters on" className={cn('flex min-w-0 flex-wrap items-center gap-1.5', className)}>
      {filters.map((filter) => (
        <button
          key={filter.key}
          type="button"
          aria-label={`Take off: ${filter.label}`}
          onClick={filter.onRemove}
          className="bg-muted/50 hover:bg-muted text-foreground inline-flex h-6 max-w-full min-w-0 items-center gap-1 rounded-sm border px-2 text-xs outline-none transition-[background-color] duration-150 ease-out focus-visible:ring-ring/50 focus-visible:ring-2"
        >
          <span className="truncate">{filter.label}</span>
          <XIcon aria-hidden className="text-muted-foreground size-3 shrink-0" />
        </button>
      ))}
      {filters.length > 1 && onClearAll ? (
        <Button variant="clear" size="xs" onClick={onClearAll}>
          Clear all
        </Button>
      ) : null}
    </div>
  );
}
