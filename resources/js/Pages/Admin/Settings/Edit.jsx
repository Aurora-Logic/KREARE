import AdminLayout from '../../../components/admin/AdminLayout';
import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { FormSection, ImageField, TextField } from '@/components/admin/fields';
import { UnsavedGuard } from '@/components/admin/UnsavedGuard';

// How people reach the studio, and the brand marks.

export default function SettingsEdit({ settings }) {
    const form = useForm(settings);
    const d = form.data;
    const e = form.errors;
    const submit = (ev) => { ev.preventDefault(); form.put('/admin/settings', { preserveScroll: true, onSuccess: () => form.setDefaults() }); };

    return (
        <AdminLayout breadcrumbs={[{ label: 'Settings' }]}>
            <Head title="Settings" />
            <UnsavedGuard dirty={form.isDirty && !form.processing} />
            <form onSubmit={submit} noValidate>
                <FormSection title="Contact" description="In the contact section, the phone menu, the thank-you card, and the details search engines read.">
                    <TextField label="Phone" value={d.phone} onChange={(v) => form.setData('phone', v)} max={40} inputMode="tel" error={e.phone} />
                    <TextField label="Email" value={d.email} onChange={(v) => form.setData('email', v)} max={190} inputMode="email" error={e.email} />
                    <TextField label="Instagram handle" value={d.instagram} onChange={(v) => form.setData('instagram', v)} max={31} help="Without the @." error={e.instagram} />
                    <TextField label="Studio address" value={d.address} onChange={(v) => form.setData('address', v)} max={300} multiline error={e.address} />
                </FormSection>
                <FormSection title="Enquiries" description="Where an email goes each time someone signs the card or applies for a role. It can differ from the public address.">
                    <TextField label="Send new enquiries to" value={d.notifyEmail} onChange={(v) => form.setData('notifyEmail', v)} max={190} inputMode="email" error={e.notifyEmail} />
                </FormSection>
                <FormSection title="Logos" description="KREARE’s hand-drawn mark. Transparent PNGs, drawn for the black page.">
                    <ImageField label="White mark" value={d.logoLight} onChange={(v) => form.setData('logoLight', v)} help="The menu, the hero and the spinning stamps." error={e.logoLight} aspect="aspect-[445/350] max-w-48" />
                    <ImageField label="Red mark" value={d.logoRed} onChange={(v) => form.setData('logoRed', v)} help="The loading screen and the large mark behind the footer." error={e.logoRed} aspect="aspect-[445/350] max-w-48" />
                </FormSection>
                <SaveBar form={form} />
            </form>
        </AdminLayout>
    );
}

/** Held at the foot of a form: whether it is saved, what was refused, and Save. */
export function SaveBar({ form, label = 'Save changes' }) {
    const errorCount = Object.keys(form.errors).length;
    return (
        <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t bg-background px-4 py-3 sm:-mx-6 sm:px-6">
            <p className={errorCount ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'} aria-live="polite">
                {errorCount ? `${errorCount} ${errorCount === 1 ? 'field needs' : 'fields need'} another look.` : form.processing ? 'Saving…' : form.isDirty ? 'Unsaved changes' : 'Saved'}
            </p>
            <div className="flex gap-2">
                {form.isDirty && !form.processing && <Button type="button" variant="outline" onClick={() => { form.reset(); form.clearErrors(); }}>Discard</Button>}
                <Button type="submit" disabled={!form.isDirty || form.processing}>{form.processing ? 'Saving…' : label}</Button>
            </div>
        </div>
    );
}
