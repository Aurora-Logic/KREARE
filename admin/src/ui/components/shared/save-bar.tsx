import { CheckIcon, SpinnerGapIcon } from '@phosphor-icons/react';
import { Button } from '../ui/button';

/**
 * The bar held at the foot of an edited screen: whether it is saved, what
 * went wrong if the save was refused, and Save. It rides above the phone's
 * bottom bar (--phone-bar), so Save is never under it.
 *
 * Place it last inside the screen. The form around it submits on Enter.
 */
export function SaveBar({ dirty, pending, error, onCancel, saveLabel = 'Save changes' }: { dirty: boolean; pending?: boolean; error?: string | null; onCancel: () => void; saveLabel?: string }) {
  return (
    <div data-save-bar className="bg-background sticky bottom-(--phone-bar) z-10 -mx-4 mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t px-4 py-3 md:-mx-6 md:px-6" data-print="hide">
      <p aria-live="polite" className={error ? 'text-destructive min-w-0 text-[13px]' : 'text-muted-foreground min-w-0 text-xs'}>
        {error ?? (pending ? 'Saving…' : dirty ? 'Unsaved changes' : 'Saved')}
      </p>
      <span className="ml-auto flex items-center gap-2">
        {dirty && !pending ? (
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Discard
          </Button>
        ) : null}
        <Button type="submit" size="sm" disabled={!dirty || pending}>
          {pending ? <SpinnerGapIcon className="animate-spin" data-icon="inline-start" /> : <CheckIcon data-icon="inline-start" />}
          {saveLabel}
        </Button>
      </span>
    </div>
  );
}
