import { useId } from 'react';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/components/ui/field';
import { Input } from '@/ui/components/ui/input';
import { Textarea } from '@/ui/components/ui/textarea';
import { WIDE } from '@/ui/components/shared/layout';
import { cn } from '@/ui/lib/utils';

/**
 * A line or a paragraph of copy, with how much room is left. The limit is
 * the server's, so the counter and a refusal always agree.
 */
export function TextField({
  label,
  value,
  onChange,
  max,
  multiline = false,
  help,
  error,
  required = true,
  recommended,
  inputMode,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  multiline?: boolean;
  help?: string | null;
  error?: string;
  required?: boolean;
  /** A softer limit (search results cut titles at about 60): past it the count turns amber, but saving still works. */
  recommended?: number;
  inputMode?: 'numeric' | 'email' | 'tel' | 'url';
  className?: string;
}) {
  const id = useId();
  const length = [...value].length;
  const over = recommended !== undefined && length > recommended;
  const props = { id, value, maxLength: max, 'aria-invalid': !!error, 'aria-describedby': `${id}-meta`, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  return (
    <Field data-invalid={!!error} className={cn(multiline && WIDE, className)}>
      <FieldLabel htmlFor={id}>
        {label}
        {required ? null : <span className="text-muted-foreground font-normal">(optional)</span>}
      </FieldLabel>
      {multiline ? <Textarea {...props} rows={Math.min(6, Math.max(2, Math.ceil(length / 70) + 1))} /> : <Input {...props} inputMode={inputMode} />}
      <div id={`${id}-meta`} className="flex items-start justify-between gap-3">
        <FieldDescription className="min-w-0">{help}</FieldDescription>
        {max ? (
          <span className={cn('shrink-0 text-xs tabular-nums', over ? 'text-warning' : 'text-muted-foreground')}>
            {length} / {recommended ?? max}
          </span>
        ) : null}
      </div>
      <FieldError>{error}</FieldError>
    </Field>
  );
}
