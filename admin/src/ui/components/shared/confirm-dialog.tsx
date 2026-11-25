import { useState, type ReactNode } from 'react';
import { SpinnerGapIcon } from '@phosphor-icons/react';
import { errorMessage } from '../../lib/errors';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { ResponsiveDialog, ResponsiveDialogActions } from './responsive-dialog';

/**
 * A consequential action, asked once more. It can ask for a reason (written
 * to the audit log) and, for the ones that cannot be undone, for the record’s
 * name typed out, so a slip of the mouse never deletes or restores a shop.
 * The ones that cannot be undone also ask for a fresh code from the
 * authenticator, which the server requires, so a session left open cannot
 * do them alone. The action's own error is shown here, beside the button,
 * not in a toast the reader might miss.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  pendingLabel,
  destructive,
  reason,
  reasonPlaceholder = 'What happened, and why this is the right step',
  typeToConfirm,
  twoFactor,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  pendingLabel?: string;
  destructive?: boolean;
  reason?: boolean | 'optional';
  reasonPlaceholder?: string;
  typeToConfirm?: string;
  twoFactor?: boolean;
  onConfirm: (input: { reason: string; typed: string; code: string }) => Promise<unknown>;
  children?: ReactNode;
}) {
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title={title} description={description} className="sm:max-w-md">
      <ConfirmBody
        confirmLabel={confirmLabel}
        cancelLabel={cancelLabel}
        pendingLabel={pendingLabel}
        destructive={destructive}
        reason={reason}
        reasonPlaceholder={reasonPlaceholder}
        typeToConfirm={typeToConfirm}
        twoFactor={twoFactor}
        onConfirm={onConfirm}
        onDone={() => onOpenChange(false)}
      >
        {children}
      </ConfirmBody>
    </ResponsiveDialog>
  );
}

function ConfirmBody({
  confirmLabel,
  cancelLabel,
  pendingLabel,
  destructive,
  reason,
  reasonPlaceholder,
  typeToConfirm,
  twoFactor,
  onConfirm,
  onDone,
  children,
}: {
  confirmLabel: string;
  cancelLabel?: string;
  pendingLabel?: string;
  destructive?: boolean;
  reason?: boolean | 'optional';
  reasonPlaceholder: string;
  typeToConfirm?: string;
  twoFactor?: boolean;
  onConfirm: (input: { reason: string; typed: string; code: string }) => Promise<unknown>;
  onDone: () => void;
  children?: ReactNode;
}) {
  const [why, setWhy] = useState('');
  const [typed, setTyped] = useState('');
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const needsReason = reason === true;
  const ready = (!needsReason || why.trim().length >= 4) && (!typeToConfirm || typed === typeToConfirm) && (!twoFactor || /^\d{6}$/.test(code));

  const submit = async () => {
    if (!ready || pending) return;
    setPending(true);
    setError(null);
    try {
      await onConfirm({ reason: why.trim(), typed, code });
      onDone();
    } catch (e) {
      setError(errorMessage(e));
      setPending(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      {children}
      {reason ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirm-reason">
            Reason{reason === 'optional' ? <span className="text-muted-foreground font-normal"> (optional)</span> : null}
          </Label>
          <Textarea id="confirm-reason" value={why} onChange={(e) => setWhy(e.target.value)} placeholder={reasonPlaceholder} rows={3} maxLength={500} autoFocus />
          <p className="text-muted-foreground text-xs">Written to the audit log with your name.</p>
        </div>
      ) : null}
      {typeToConfirm ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirm-typed">
            Type <span className="font-mono font-semibold select-all">{typeToConfirm}</span> to confirm
          </Label>
          <Input id="confirm-typed" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} autoFocus={!reason} aria-invalid={typed.length > 0 && typed !== typeToConfirm} />
        </div>
      ) : null}
      {twoFactor ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirm-code">Code from your authenticator</Label>
          <Input
            id="confirm-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="6 digits"
            className="font-mono tracking-widest"
            aria-describedby="confirm-code-hint"
          />
          <p id="confirm-code-hint" className="text-muted-foreground text-xs">
            This can’t be undone, so it asks for a fresh code.
          </p>
        </div>
      ) : null}
      <div aria-live="assertive" className="empty:hidden">
        {error ? <p className="text-destructive text-[13px]">{error}</p> : null}
      </div>
      <ResponsiveDialogActions>
        <Button variant="outline" type="button" onClick={onDone}>
          {cancelLabel ?? 'Cancel'}
        </Button>
        <Button
          type="button"
          variant={destructive ? 'destructive-solid' : 'default'}
          disabled={!ready || pending}
          onClick={() => void submit()}
        >
          {pending ? <SpinnerGapIcon className="animate-spin" data-icon="inline-start" /> : null}
          {pending ? (pendingLabel ?? 'Working…') : confirmLabel}
        </Button>
      </ResponsiveDialogActions>
    </form>
  );
}
