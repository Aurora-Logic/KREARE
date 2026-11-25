import type { ReactNode } from 'react';
import { CheckCircleIcon, InfoIcon, MinusCircleIcon, WarningIcon, XCircleIcon } from '@phosphor-icons/react';
import { cn } from '../../lib/utils';

// Status is never colour alone: every badge carries its word and an icon,
// and every tone is a named surface measured for contrast in both themes.
// Healthy and done are drawn quiet on purpose (see theme.css): on a board of
// forty records the eye should go to the three that need it.

export type Tone = 'quiet' | 'accent' | 'warning' | 'danger' | 'info' | 'muted';

const TONE: Record<Tone, string> = {
  quiet: 'bg-muted text-foreground',
  accent: 'bg-primary-tint text-primary-text',
  warning: 'bg-surface-yellow text-warning',
  danger: 'bg-surface-red text-destructive',
  info: 'bg-surface-blue text-info',
  muted: 'bg-transparent text-muted-foreground ring-1 ring-inset ring-border',
};

const ICON: Record<Tone, ReactNode> = {
  quiet: <CheckCircleIcon weight="fill" />,
  accent: <CheckCircleIcon weight="fill" />,
  warning: <WarningIcon weight="fill" />,
  danger: <XCircleIcon weight="fill" />,
  info: <InfoIcon weight="fill" />,
  muted: <MinusCircleIcon weight="fill" />,
};

export function Badge({ tone, children, icon, className }: { tone: Tone; children: ReactNode; icon?: ReactNode | false; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 shrink-0 items-center gap-1 rounded-sm px-1.5 text-[11px] leading-none font-medium whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0',
        TONE[tone],
        className,
      )}
    >
      {icon === false ? null : (icon ?? ICON[tone])}
      {children}
    </span>
  );
}
