import { useId, useRef, useState } from 'react';
import { ImageIcon, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

/** Where a stored image is drawn from: bundled files at the site root, uploads under /storage. */
export function mediaUrl(path) {
    if (!path) return null;
    return path.startsWith('img/') ? `/${path}` : `/storage/${path}`;
}

function xsrf() {
    const m = /(?:^|;\s*)XSRF-TOKEN=([^;]+)/.exec(document.cookie);
    return m ? decodeURIComponent(m[1]) : '';
}

/** A line or a paragraph of copy, with how much room is left. The limit is the server's. */
export function TextField({ label, value, onChange, max, multiline = false, help, error, required = true, recommended, className, inputMode, type }) {
    const id = useId();
    const length = [...(value ?? '')].length;
    const over = recommended !== undefined && length > recommended;
    const Control = multiline ? Textarea : Input;
    return (
        <div className={cn('space-y-2', multiline && 'sm:col-span-full', className)}>
            <Label htmlFor={id}>
                {label}
                {!required && <span className="font-normal text-muted-foreground">(optional)</span>}
            </Label>
            <Control
                id={id}
                value={value ?? ''}
                maxLength={max}
                type={type}
                inputMode={inputMode}
                aria-invalid={!!error}
                rows={multiline ? Math.min(8, Math.max(3, Math.ceil(length / 80) + 1)) : undefined}
                onChange={(e) => onChange(e.target.value)}
            />
            <div className="flex items-start justify-between gap-3">
                <p className="text-xs text-muted-foreground">{help}</p>
                {max ? <span className={cn('shrink-0 text-xs tabular-nums', over ? 'text-amber-600' : 'text-muted-foreground')}>{length} / {recommended ?? max}</span> : null}
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

/**
 * An image chosen by uploading. The file goes up at once, so the preview is
 * the real stored file, but only the form changes: nothing on the website
 * moves until it is saved.
 */
export function ImageField({ label, value, onChange, help, error, aspect = 'aspect-video', fit = 'contain', className }) {
    const id = useId();
    const input = useRef(null);
    const [pending, setPending] = useState(false);
    const [uploadError, setUploadError] = useState(null);
    const [size, setSize] = useState(null);
    const url = mediaUrl(value);
    const shown = uploadError || error;

    async function upload(file) {
        setPending(true);
        setUploadError(null);
        try {
            const body = new FormData();
            body.append('file', file);
            const res = await fetch('/admin/uploads', { method: 'POST', body, credentials: 'same-origin', headers: { Accept: 'application/json', 'X-XSRF-TOKEN': xsrf() } });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                setUploadError(json?.errors?.file?.[0] || (res.status === 413 ? 'That file is too big. Keep images under 6 MB.' : json?.message || `The upload failed (${res.status}).`));
                return;
            }
            onChange(json.path);
            setSize(json.width && json.height ? `${json.width} × ${json.height} px` : null);
        } catch {
            setUploadError('The image could not be sent. Check the connection and try again.');
        } finally {
            setPending(false);
        }
    }

    return (
        <div className={cn('space-y-2', className)}>
            <Label htmlFor={id}>{label}</Label>
            {/* Drawn on black: KREARE's marks and photos are made for its black page. */}
            <div className={cn('flex w-full max-w-sm items-center justify-center overflow-hidden rounded-md border bg-neutral-950', aspect)}>
                {url ? <img src={url} alt="" className={cn('h-full w-full', fit === 'cover' ? 'object-cover' : 'object-contain p-3')} /> : <ImageIcon className="h-8 w-8 text-neutral-500" />}
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <Button id={id} type="button" variant="outline" size="sm" disabled={pending} onClick={() => input.current?.click()}>
                    <Upload className="mr-1.5 h-4 w-4" />
                    {pending ? 'Uploading…' : url ? 'Replace image' : 'Upload image'}
                </Button>
                {size && <span className="text-xs tabular-nums text-muted-foreground">{size}</span>}
                <input
                    ref={input}
                    type="file"
                    hidden
                    accept="image/jpeg,image/png,image/webp,image/gif,image/x-icon,.ico"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) upload(file);
                    }}
                />
            </div>
            {help && <p className="text-xs text-muted-foreground">{help}</p>}
            {shown && <p className="text-sm text-destructive">{shown}</p>}
        </div>
    );
}

/** A titled group of fields: the heading and help on the left, the fields in a grid across the width. */
export function FormSection({ title, description, children, columns = 'auto' }) {
    return (
        <section className="grid gap-4 border-b py-6 first:pt-0 last:border-b-0 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
            <div className="space-y-1">
                <h2 className="text-base font-semibold">{title}</h2>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            <div className={cn('grid min-w-0 content-start gap-x-5 gap-y-5 [&>*]:min-w-0', columns === 'auto' ? 'grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3' : 'grid-cols-1')}>{children}</div>
        </section>
    );
}

/** The foot of every form, held at the bottom of the screen while the form scrolls under it.
 *  Its negative margins cancel the content padding, so it meets the edges and the bottom. */
export function SaveBarFrame({ children }) {
    return (
        <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-wrap items-center justify-between gap-3 border-t bg-background px-4 py-3 sm:-mx-6 sm:-mb-6 sm:px-6">
            {children}
        </div>
    );
}
