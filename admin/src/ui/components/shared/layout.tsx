import type { ReactNode } from 'react';
import { CaretRightIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { cn } from '../../lib/utils';

// The few shapes a screen is made of. The page surface is the surface: only
// a panel (a bounded group of facts or a chart) gets a border.

export function Panel({ title, description, action, children, className, bodyClassName, id }: { title?: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string; id?: string }) {
  return (
    <section aria-labelledby={title && id ? id : undefined} className={cn('bg-card flex min-w-0 flex-col rounded-md border', className)}>
      {title || action ? (
        <header className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b px-4 py-2">
          <div className="flex min-w-0 flex-col">
            {title ? (
              <h2 id={id} className="text-[13px] font-semibold">
                {title}
              </h2>
            ) : null}
            {description ? <p className="text-muted-foreground text-xs">{description}</p> : null}
          </div>
          {action ? <div className="flex shrink-0 items-center gap-1">{action}</div> : null}
        </header>
      ) : null}
      <div className={cn('min-w-0 flex-1', bodyClassName)}>{children}</div>
    </section>
  );
}

/**
 * The head of a screen about one record (an order, a customer): its name,
 * its state, a line of facts, and what can be done to it. Every such screen
 * starts with this, so the name is always in the same place and the same
 * size, and the actions are always top right.
 */
export function RecordHeader({ title, badges, meta, actions, className }: { title: ReactNode; badges?: ReactNode; meta?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <header className={cn('flex flex-col gap-3 md:flex-row md:items-start md:justify-between', className)}>
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          {badges}
        </div>
        {meta ? <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">{meta}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function PanelLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="text-primary hover:bg-primary-tint inline-flex h-7 items-center gap-0.5 rounded-md px-2 text-[13px] font-medium">
      {children}
      <CaretRightIcon className="size-3" />
    </Link>
  );
}

/**
 * A row of headline figures in one strip, divided by hairlines rather than
 * six boxes. Each may link to where the number comes from.
 */
export function Figures({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('bg-card grid grid-cols-2 overflow-hidden rounded-md border md:grid-cols-4 [&>*]:border-border max-md:[&>*:nth-child(-n+2)]:border-b max-md:[&>*:nth-child(odd)]:border-r md:[&>*:not(:last-child)]:border-r', className)}>{children}</div>;
}

export function Figure({ label, value, note, to, tone }: { label: string; value: ReactNode; note?: ReactNode; to?: string; tone?: 'danger' | 'warning' }) {
  const body = (
    <dl className="flex flex-col gap-1">
      <dt className="text-muted-foreground flex items-center gap-1 text-xs font-medium">
        {label}
        {to ? <CaretRightIcon aria-hidden className="size-3 opacity-0 transition-opacity group-hover:opacity-100" /> : null}
      </dt>
      <dd className={cn('text-2xl font-semibold tracking-tight tabular-nums md:text-[28px]', tone === 'danger' && 'text-destructive', tone === 'warning' && 'text-warning')}>{value}</dd>
      {note ? <dd className="text-muted-foreground text-xs">{note}</dd> : null}
    </dl>
  );
  return to ? (
    <Link to={to} data-own-target className="group hover:bg-muted/50 flex min-w-0 flex-col gap-1 px-4 py-3.5 md:px-5 md:py-4">
      {body}
    </Link>
  ) : (
    <div className="flex min-w-0 flex-col gap-1 px-4 py-3.5 md:px-5 md:py-4">{body}</div>
  );
}

/** A list's controls: search, filters and the count on the left, actions on the right. */
export function Toolbar({ children, actions, className }: { children?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    // One wrapping row: on a phone the search takes the first line and the
    // action ends the second, beside the filters. As a column of its own the
    // action hung between the two lines.
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {children}
      {actions ? <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** Facts about a record: label over value, in a grid that reflows on a phone. */
export function Facts({ items, className }: { items: { label: string; value: ReactNode; wide?: boolean }[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 xl:grid-cols-4', className)}>
      {items.map((f) => (
        <div key={f.label} className={cn('flex min-w-0 flex-col gap-0.5', f.wide && 'col-span-2')}>
          <dt className="text-muted-foreground text-xs">{f.label}</dt>
          <dd className="min-w-0 text-[13px] break-words">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Tabs that live in the address (?tab=…), so every section can be linked and Back works. */
export function LinkTabs({ tabs, current, label }: { tabs: { id: string; label: string; count?: number; to: string }[]; current: string; label: string }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex min-w-max gap-1 border-b">
        {tabs.map((t) => {
          const active = t.id === current;
          return (
            <li key={t.id}>
              <Link
                to={t.to}
                replace
                aria-current={active ? 'page' : undefined}
                data-own-target
                className={cn(
                  '-mb-px flex h-10 items-center gap-1.5 border-b-2 px-2.5 text-[13px] whitespace-nowrap transition-colors',
                  active ? 'border-primary text-foreground font-medium' : 'text-muted-foreground hover:text-foreground border-transparent',
                )}
              >
                {t.label}
                {t.count !== undefined ? <span className={cn('rounded-sm px-1 text-[11px] tabular-nums', active ? 'bg-primary-tint text-primary-text' : 'bg-muted')}>{t.count}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * A section of a form: a heading and its help on the left from a laptop up,
 * the fields on the right in a grid that uses the whole width: one column on
 * a phone, two from a tablet, three on a wide screen. A single column capped
 * at 36rem left most of a desktop empty and made long forms twice as tall.
 *
 * A field that needs the whole row (a paragraph, a preview, a list, a switch
 * with its explanation) takes `className={WIDE}`.
 */
export function FormSection({ title, description, children, className, columns = 'auto' }: { title: string; description?: ReactNode; children: ReactNode; className?: string; columns?: 'auto' | 'one' }) {
  return (
    <section className={cn('grid gap-4 border-b py-5 first:pt-0 last:border-b-0 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8', className)}>
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description ? <p className="text-muted-foreground text-[13px]">{description}</p> : null}
      </div>
      <div className={cn('grid min-w-0 content-start gap-x-5 gap-y-4 [&>*]:min-w-0', columns === 'auto' ? 'grid-cols-1 md:grid-cols-2 2xl:grid-cols-3' : 'grid-cols-1')}>{children}</div>
    </section>
  );
}

/** For a FormSection child that should span the whole row of its grid. */
export const WIDE = 'col-span-full';
