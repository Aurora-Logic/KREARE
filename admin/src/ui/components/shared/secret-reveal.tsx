import { useState } from 'react';
import { CheckIcon, CopyIcon, WarningIcon } from '@phosphor-icons/react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

/**
 * A secret shown once, at the moment it is made. The server keeps only its hash, so
 * this is the one chance to take it: the copy is the convenience and the
 * selectable text the guarantee, since a clipboard can be refused. Closing
 * asks for a deliberate step once nothing has been copied.
 */
export function SecretReveal({ label, value, note }: { label: string; value: string; note: string }) {
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="bg-surface-yellow text-foreground flex items-start gap-2 rounded-md px-3 py-2.5 text-[13px]">
        <WarningIcon weight="fill" className="text-warning mt-0.5 size-4 shrink-0" />
        <span>{note}</span>
      </p>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium" id="secret-label">
          {label}
        </span>
        <div className="flex items-stretch gap-2">
          <code aria-labelledby="secret-label" data-secret className="bg-muted min-w-0 flex-1 rounded-md border px-3 py-2 font-mono text-[13px] break-all select-all">
            {value}
          </code>
          <Button variant={copied === 'yes' ? 'outline' : 'default'} className={cn('h-auto shrink-0')} onClick={() => void copy()}>
            {copied === 'yes' ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
            {copied === 'yes' ? 'Copied' : 'Copy'}
          </Button>
        </div>
        <p aria-live="polite" className="text-muted-foreground min-h-4 text-xs">
          {copied === 'yes' ? 'On your clipboard. Paste it where it belongs now.' : copied === 'failed' ? 'This browser refused the clipboard. Select the text above and copy it by hand.' : ''}
        </p>
      </div>
    </div>
  );
}
