import { fieldError } from '@/api/client';
import { api } from '@/api/endpoints';
import { keys, useAction, useSettings } from '@/api/queries';
import type { SiteSettings } from '@/api/types';
import { useCan } from '@/lib/session';
import { ImageField } from '@/parts/image-field';
import { TextField } from '@/parts/text-field';
import { FormSection, LinkTabs } from '@/ui/components/shared/layout';
import { SaveBar } from '@/ui/components/shared/save-bar';
import { BlockSkeleton, ErrorState } from '@/ui/components/shared/states';
import { useTheme } from '@/ui/components/theme-provider';
import { ToggleGroup, ToggleGroupItem } from '@/ui/components/ui/toggle-group';
import { useDraft } from '@/ui/hooks/use-draft';
import { errorMessage } from '@/ui/lib/errors';
import { useUrlState, withParam } from '@/ui/lib/url-state';

// What is not a section of the page: how people reach the studio, the brand
// marks, and this browser's theme. Tabs are in the address.

const TABS = [
  { id: 'contact', label: 'Contact' },
  { id: 'brand', label: 'Logos' },
  { id: 'appearance', label: 'Appearance' },
] as const;

export function SettingsPage() {
  const url = useUrlState();
  const current = TABS.find((t) => t.id === url.get('tab'))?.id ?? 'contact';
  return (
    <>
      <LinkTabs label="Settings sections" current={current} tabs={TABS.map((t) => ({ id: t.id, label: t.label, to: withParam(url.params, 'tab', t.id === 'contact' ? null : t.id) }))} />
      {current === 'appearance' ? <AppearanceTab /> : <SiteTab tab={current} />}
    </>
  );
}

function SiteTab({ tab }: { tab: 'contact' | 'brand' }) {
  const canEdit = useCan('content.edit');
  const { data, isPending, isError, error, refetch } = useSettings();
  const draft = useDraft<SiteSettings>(data);
  const save = useAction(api.updateSettings, { invalidate: [keys.settings], success: 'Saved. The website shows it now.', quiet: true, onSuccess: draft.reset });
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} title="The settings didn’t load" />;
  if (isPending) return <BlockSkeleton className="h-72 w-full" />;
  const s = draft.value;
  const err = (f: string) => fieldError(save.error, f);
  return (
    <form
      className="flex flex-1 flex-col"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.dirty && canEdit) save.mutate(draft.patch);
      }}
    >
      {tab === 'contact' ? (
        <>
          <FormSection title="On the website" description="In the contact section, the phone menu, the thank-you card and the details search engines read.">
            <TextField label="Phone" value={s.phone} onChange={(phone) => draft.set({ phone })} max={40} inputMode="tel" error={err('phone')} />
            <TextField label="Email" value={s.email} onChange={(email) => draft.set({ email })} max={190} inputMode="email" error={err('email')} />
            <TextField label="Instagram handle" value={s.instagram} onChange={(instagram) => draft.set({ instagram })} max={31} help="Without the @." error={err('instagram')} />
            <TextField label="Studio address" value={s.address} onChange={(address) => draft.set({ address })} max={300} multiline error={err('address')} />
          </FormSection>
          <FormSection title="Enquiries" description="Where an email goes each time someone signs the card. It can differ from the public address.">
            <TextField label="Send new enquiries to" value={s.notifyEmail} onChange={(notifyEmail) => draft.set({ notifyEmail })} max={190} inputMode="email" error={err('notifyEmail')} />
          </FormSection>
        </>
      ) : (
        <FormSection title="Logos" description="KREARE’s hand-drawn mark. Transparent PNGs, drawn for the black page.">
          <ImageField label="White mark" value={s.logoLight} onChange={(logoLight) => draft.set({ logoLight })} help="The menu, the hero and the spinning stamps." error={err('logoLight')} aspect="aspect-[445/350] max-w-48" />
          <ImageField label="Red mark" value={s.logoRed} onChange={(logoRed) => draft.set({ logoRed })} help="The loading screen and the large mark behind the footer." error={err('logoRed')} aspect="aspect-[445/350] max-w-48" />
        </FormSection>
      )}
      <SaveBar dirty={draft.dirty} pending={save.isPending} error={save.isError ? errorMessage(save.error) : null} onCancel={() => { draft.reset(); save.reset(); }} />
    </form>
  );
}

// A display preference of this browser, not a setting of the site: it
// applies at once and needs no Save.
function AppearanceTab() {
  const { theme, setTheme } = useTheme();
  return (
    <FormSection title="Theme" description="Applies to this browser only.">
      <ToggleGroup
        variant="outline"
        aria-label="Theme"
        value={[theme]}
        onValueChange={(next: string[]) => {
          const chosen = next[0];
          if (chosen === 'light' || chosen === 'dark' || chosen === 'system') setTheme(chosen);
        }}
        className="self-start"
      >
        <ToggleGroupItem value="light">Light</ToggleGroupItem>
        <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
        <ToggleGroupItem value="system">Match the system</ToggleGroupItem>
      </ToggleGroup>
    </FormSection>
  );
}
