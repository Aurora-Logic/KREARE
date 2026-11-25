import { useId, useRef, useState } from 'react';
import { ImageIcon, UploadSimpleIcon } from '@phosphor-icons/react';
import { mediaUrl, upload } from '@/api/client';
import { Button } from '@/ui/components/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/components/ui/field';
import { errorMessage } from '@/ui/lib/errors';
import { cn } from '@/ui/lib/utils';

/**
 * An image chosen by uploading a file. The upload happens at once (so the
 * preview is the real stored file), but the field only changes the draft:
 * nothing on the website moves until the form is saved.
 */
export function ImageField({
  label,
  value,
  onChange,
  help,
  error,
  aspect = 'aspect-video',
  fit = 'contain',
  className,
}: {
  label: string;
  value: string | null;
  onChange: (path: string) => void;
  help?: string | null;
  error?: string;
  /** The preview's shape, as the image is shown on the site. */
  aspect?: string;
  fit?: 'contain' | 'cover';
  className?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const url = mediaUrl(value);
  const shown = uploadError ?? error;
  return (
    <Field data-invalid={!!shown} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className={cn('bg-preview-ground flex w-full max-w-sm items-center justify-center overflow-hidden rounded-md border', aspect)}>
        {url ? <img src={url} alt="" className={cn('size-full', fit === 'cover' ? 'object-cover' : 'object-contain p-3')} /> : <ImageIcon aria-hidden className="text-muted-foreground size-8" />}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button id={id} type="button" variant="outline" size="sm" disabled={pending} onClick={() => input.current?.click()} aria-describedby={help ? `${id}-help` : undefined}>
          <UploadSimpleIcon data-icon="inline-start" />
          {pending ? 'Uploading…' : url ? 'Replace image' : 'Upload image'}
        </Button>
        {size ? <span className="text-muted-foreground text-xs tabular-nums">{size}</span> : null}
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/x-icon,.ico"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            setPending(true);
            setUploadError(null);
            upload(file).then(
              (r) => {
                onChange(r.path);
                setSize(r.width && r.height ? `${String(r.width)} × ${String(r.height)} px` : null);
                setPending(false);
              },
              (err: unknown) => {
                setUploadError(errorMessage(err));
                setPending(false);
              },
            );
          }}
        />
      </div>
      {help ? <FieldDescription id={`${id}-help`}>{help}</FieldDescription> : null}
      <FieldError>{shown}</FieldError>
    </Field>
  );
}
