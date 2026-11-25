import { useId, useState, type ReactNode } from 'react';
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '../ui/combobox';
import { Field, FieldLabel } from '../ui/field';
import { InputGroupAddon } from '../ui/input-group';
import { cn } from '../../lib/utils';

// Every dropdown in the admin: the field itself is the search box. Click it
// or just start typing; the list narrows as you type and Enter picks the
// first match. Same value-in, value-out shape as a Select.

export interface SearchableOption {
  value: string;
  label: string;
  // A short note shown dimmed at the end of the row (an email, a count).
  hint?: string;
  // Drawn before the name in the list, and in the field once chosen: a
  // person's avatar (`<PersonAvatar name=… />`), a swatch. Not searched.
  leading?: ReactNode;
}

// How well an option answers what was typed: the name first (starting with
// it, then containing it), then the hint; digits also match without spaces,
// so "98470" finds "+91 98470 11223". 0 means no match.
function rank(option: SearchableOption, query: string): number {
  const q = query.trim().toLowerCase();
  if (q === '') return 1;
  const label = option.label.toLowerCase();
  const all = `${label} ${(option.hint ?? '').toLowerCase()}`;
  const words = q.split(/\s+/u);
  if (label.startsWith(q)) return 4;
  if (words.every((word) => label.includes(word))) return 3;
  if (words.every((word) => all.includes(word))) return 2;
  const digits = q.replace(/\D/gu, '');
  return digits.length >= 3 && all.replace(/\D/gu, '').includes(digits) ? 1 : 0;
}

// Escape with the list closed is not the field's to use: Base UI would
// empty the field, clear the choice and keep the key from the dialog around
// it. Instead the chosen name stays and the key goes on (the dialog closes).
function escapeWhileClosed(details: { reason: string; event: Event }): boolean {
  const field = details.event.target;
  return details.reason === 'escape-key' && field instanceof HTMLElement && field.getAttribute('aria-expanded') !== 'true';
}

export function SearchableSelect({
  value,
  onValueChange,
  options,
  label,
  placeholder = 'Type to search',
  emptyMessage = 'Nothing matches that.',
  showLabel = false,
  clearable = false,
  clearLabel,
  id,
  icon,
  disabled = false,
  invalid = false,
  className,
}: {
  value: string | null;
  onValueChange: (value: string | null) => void;
  options: readonly SearchableOption[];
  // Names the control for screen readers (and shows above it with showLabel).
  label: string;
  placeholder?: string;
  // Kept for callers written for the older picker; the field is the search box now.
  searchPlaceholder?: string;
  emptyMessage?: string;
  showLabel?: boolean;
  // Shows a clear (×) button once something is chosen.
  clearable?: boolean;
  // What clearing goes back to ("Anyone"): the × button is then named
  // "Back to anyone" rather than just "Clear".
  clearLabel?: string;
  id?: string;
  icon?: ReactNode;
  disabled?: boolean;
  // Red outline, as an invalid input gets.
  invalid?: boolean;
  className?: string;
}) {
  const fallbackId = useId();
  // What is typed, to rank the list; the field shows the chosen name otherwise.
  const [query, setQuery] = useState('');
  const inputId = id ?? fallbackId;
  const selected = options.find((o) => o.value === value) ?? null;
  const typing = query !== '' && query !== selected?.label;
  // The chosen option's avatar sits in the field, unless the caller gave an icon.
  const lead = icon ?? (typing ? undefined : selected?.leading);
  const shown = typing
    ? options
        .map((option, index) => ({ option, index, score: rank(option, query) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .map((x) => x.option)
    : options;

  const control = (
    <Combobox
      items={options}
      value={selected}
      onValueChange={(item: SearchableOption | null, details) => {
        if (escapeWhileClosed(details)) {
          details.cancel();
          return;
        }
        onValueChange(item ? item.value : null);
      }}
      filteredItems={shown}
      onInputValueChange={(next: string, details) => {
        if (escapeWhileClosed(details)) {
          details.cancel();
          details.allowPropagation();
          setQuery('');
          return;
        }
        setQuery(next);
      }}
      itemToStringLabel={(item: SearchableOption) => item.label}
      isItemEqualToValue={(a: SearchableOption, b: SearchableOption) => a.value === b.value}
      openOnInputClick
      autoHighlight
      disabled={disabled}
    >
      <ComboboxInput
        id={inputId}
        placeholder={placeholder}
        aria-label={showLabel ? undefined : label}
        aria-invalid={invalid || undefined}
        showClear={clearable && selected !== null}
        {...(clearLabel ? { clearLabel: `Back to ${clearLabel.toLowerCase()}` } : {})}
        disabled={disabled}
        className="w-full"
      >
        {lead ? <InputGroupAddon align="inline-start">{lead}</InputGroupAddon> : null}
      </ComboboxInput>
      <ComboboxContent className="w-auto max-w-[min(28rem,var(--available-width))] min-w-[max(var(--anchor-width),14rem)]">
        <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
        <ComboboxList>
          {(item: SearchableOption) => (
            <ComboboxItem key={item.value} value={item}>
              {item.leading ? <span className="flex shrink-0 items-center" aria-hidden>{item.leading}</span> : null}
              <span className="max-w-full min-w-0 shrink-0 truncate">{item.label}</span>
              {item.hint ? <span className="text-muted-foreground ml-auto min-w-0 flex-1 truncate text-right text-xs tabular-nums">{item.hint}</span> : null}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );

  if (showLabel) {
    return (
      <Field className={className}>
        <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
        {control}
      </Field>
    );
  }
  return <div className={cn('min-w-0', className)}>{control}</div>;
}
