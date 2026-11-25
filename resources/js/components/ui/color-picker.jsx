import * as React from 'react';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const PRESET_COLORS = [
    '#000000', '#404040', '#737373', '#a3a3a3', '#d4d4d4', '#e5e5e5', '#f5f5f5', '#ffffff',
    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6',
    '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e',
];

/**
 * A custom color picker built from shadcn/ui primitives (Popover + Input + Button).
 * - `value` / `onChange` control the selected color (hex string).
 * - Pass a custom `trigger` element, or omit it for the default swatch button.
 * - Pass `onClear` to show a "Clear / none" action.
 */
export function ColorPicker({
    value = '#000000',
    onChange,
    onClear,
    trigger,
    align = 'start',
    className,
}) {
    const defaultTrigger = (
        <Button type="button" variant="outline" size="sm" className={cn('gap-2', className)}>
            <span className="size-4 rounded-sm border" style={{ backgroundColor: value || 'transparent' }} />
            <span className="font-mono text-xs">{value || 'none'}</span>
        </Button>
    );

    return (
        <Popover>
            <PopoverTrigger asChild>{trigger ?? defaultTrigger}</PopoverTrigger>
            <PopoverContent align={align} className="w-56 p-3">
                <div className="grid grid-cols-8 gap-1.5">
                    {PRESET_COLORS.map((c) => (
                        <button
                            key={c}
                            type="button"
                            title={c}
                            onClick={() => onChange?.(c)}
                            className={cn(
                                'size-5 rounded-md border transition-transform hover:scale-110',
                                value?.toLowerCase() === c.toLowerCase() && 'ring-2 ring-ring ring-offset-1 ring-offset-background'
                            )}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>
                <div className="mt-3 flex items-center gap-2">
                    <input
                        type="color"
                        aria-label="Custom color"
                        value={/^#[0-9a-fA-F]{6}$/.test(value || '') ? value : '#000000'}
                        onChange={(e) => onChange?.(e.target.value)}
                        className="size-8 shrink-0 cursor-pointer rounded-md border bg-transparent p-0.5"
                    />
                    <Input
                        value={value || ''}
                        onChange={(e) => onChange?.(e.target.value)}
                        placeholder="#000000"
                        className="h-8 font-mono text-xs"
                    />
                </div>
                {onClear && (
                    <Button type="button" variant="ghost" size="sm" className="mt-2 w-full" onClick={onClear}>
                        Clear color
                    </Button>
                )}
            </PopoverContent>
        </Popover>
    );
}

export { PRESET_COLORS };
