import { useEditor, EditorContent } from '@tiptap/react';
import { mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle, Color, FontSize } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import { useEffect, useCallback, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ColorPicker } from '@/components/ui/color-picker';
import {
    Bold, Italic, Underline as UnderlineIcon, Strikethrough,
    Heading1, Heading2, Heading3, List, ListOrdered, Quote, Code,
    Undo, Redo, Link as LinkIcon, Unlink, AlignLeft, AlignCenter, AlignRight,
    AlignJustify, Minus, Baseline, Highlighter, Image as ImageIcon, Upload,
    Trash2, RemoveFormatting,
} from 'lucide-react';

/** Image node extended with width + alignment attributes (data-URL uploads allowed). */
const ResizableImage = Image.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            width: {
                default: null,
                parseHTML: (el) => el.style.width || el.getAttribute('width') || null,
            },
            align: {
                default: 'center',
                parseHTML: (el) => el.getAttribute('data-align') || 'center',
            },
        };
    },
    renderHTML({ HTMLAttributes }) {
        const { width, align, ...attrs } = HTMLAttributes;
        const margin = align === 'left' ? '0 auto 0 0' : align === 'right' ? '0 0 0 auto' : '0 auto';
        const style = `display:block;max-width:100%;height:auto;margin:${margin};${width ? `width:${width};` : ''}`;
        return ['img', mergeAttributes(this.options.HTMLAttributes, attrs, { 'data-align': align, style })];
    },
}).configure({ allowBase64: true });

const FONT_SIZES = [
    { label: 'Default', value: 'default' },
    { label: 'Small', value: '12px' },
    { label: 'Normal', value: '16px' },
    { label: 'Large', value: '20px' },
    { label: 'X-Large', value: '24px' },
    { label: 'Huge', value: '32px' },
];

function ToolbarButton({ onClick, active, disabled, children, title }) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn('h-7 w-7 rounded-md', active && 'bg-muted text-foreground')}
            onClick={onClick}
            disabled={disabled}
            title={title}
        >
            {children}
        </Button>
    );
}

function ToolbarDivider() {
    return <div className="mx-0.5 h-5 w-px bg-border" />;
}

/** Context-aware image menu: insert (URL / upload) when nothing selected, edit (size / align / remove) when an image is selected. */
function ImageMenu({ editor }) {
    const [open, setOpen] = useState(false);
    const [url, setUrl] = useState('');
    const [alt, setAlt] = useState('');
    const fileRef = useRef(null);
    const isImage = editor.isActive('image');
    const currentWidth = isImage ? parseInt(editor.getAttributes('image').width, 10) || 100 : 100;
    const currentAlign = isImage ? editor.getAttributes('image').align || 'center' : 'center';

    function insertUrl() {
        if (!url) return;
        editor.chain().focus().setImage({ src: url, alt, width: '100%', align: 'center' }).run();
        setUrl('');
        setAlt('');
        setOpen(false);
    }

    function onFile(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            editor.chain().focus().setImage({ src: reader.result, alt: file.name, width: '100%', align: 'center' }).run();
            setOpen(false);
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    }

    const setWidth = (v) => editor.chain().focus().updateAttributes('image', { width: `${v}%` }).run();
    const setAlign = (a) => editor.chain().focus().updateAttributes('image', { align: a }).run();

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button type="button" variant="ghost" size="icon" className={cn('h-7 w-7 rounded-md', isImage && 'bg-muted text-foreground')} title="Image">
                    <ImageIcon className="h-3.5 w-3.5" />
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 space-y-3">
                {isImage ? (
                    <>
                        <div className="space-y-2">
                            <Label className="text-xs">Width — {currentWidth}%</Label>
                            <Slider value={[currentWidth]} min={10} max={100} step={5} onValueChange={(v) => setWidth(v[0])} />
                            <div className="flex gap-1">
                                {[25, 50, 75, 100].map((p) => (
                                    <Button key={p} type="button" variant="outline" size="sm" className="h-7 flex-1 text-xs" onClick={() => setWidth(p)}>{p}%</Button>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Alignment</Label>
                            <div className="flex gap-1">
                                <Button type="button" variant={currentAlign === 'left' ? 'default' : 'outline'} size="sm" className="h-7 flex-1" onClick={() => setAlign('left')}><AlignLeft className="size-3.5" /></Button>
                                <Button type="button" variant={currentAlign === 'center' ? 'default' : 'outline'} size="sm" className="h-7 flex-1" onClick={() => setAlign('center')}><AlignCenter className="size-3.5" /></Button>
                                <Button type="button" variant={currentAlign === 'right' ? 'default' : 'outline'} size="sm" className="h-7 flex-1" onClick={() => setAlign('right')}><AlignRight className="size-3.5" /></Button>
                            </div>
                        </div>
                        <Button type="button" variant="destructive" size="sm" className="w-full" onClick={() => { editor.chain().focus().deleteSelection().run(); setOpen(false); }}>
                            <Trash2 className="size-3.5" /> Remove image
                        </Button>
                    </>
                ) : (
                    <>
                        <div className="space-y-2">
                            <Label className="text-xs">Image URL</Label>
                            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/photo.jpg" className="h-8" />
                            <Input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Alt text (optional)" className="h-8" />
                            <Button type="button" size="sm" className="w-full" onClick={insertUrl} disabled={!url}>Insert from URL</Button>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
                        </div>
                        <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => fileRef.current?.click()}>
                            <Upload className="size-3.5" /> Upload from device
                        </Button>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
                    </>
                )}
            </PopoverContent>
        </Popover>
    );
}

export function RichTextEditor({ value, onChange, placeholder = 'Start writing...', className }) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
            Underline,
            Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-primary underline' } }),
            Placeholder.configure({ placeholder }),
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            TextStyle,
            Color,
            FontSize,
            Highlight.configure({ multicolor: true }),
            ResizableImage,
        ],
        content: value,
        onUpdate: ({ editor }) => onChange(editor.getHTML()),
        editorProps: {
            attributes: {
                class: 'prose prose-sm max-w-none focus:outline-none min-h-[220px] px-3 py-2',
            },
        },
    });

    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value, false);
        }
    }, [value, editor]);

    const setLink = useCallback(() => {
        if (!editor) return;
        const previousUrl = editor.getAttributes('link').href;
        const url = window.prompt('URL', previousUrl);
        if (url === null) return;
        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }
        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }, [editor]);

    if (!editor) return null;

    const currentFontSize = editor.getAttributes('textStyle').fontSize || 'default';

    return (
        <div className={cn('rounded-lg border border-border overflow-hidden bg-background', className)}>
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/30 px-1.5 py-1">
                <Select
                    value={currentFontSize}
                    onValueChange={(v) => v === 'default'
                        ? editor.chain().focus().unsetFontSize().run()
                        : editor.chain().focus().setFontSize(v).run()}
                >
                    <SelectTrigger size="sm" className="h-7 w-[104px] text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        {FONT_SIZES.map((f) => (<SelectItem key={f.value} value={f.value} className="text-xs">{f.label}</SelectItem>))}
                    </SelectContent>
                </Select>

                <ToolbarDivider />

                <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><Bold className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><Italic className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline"><UnderlineIcon className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strikethrough"><Strikethrough className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Inline code"><Code className="h-3.5 w-3.5" /></ToolbarButton>

                <ToolbarDivider />

                {/* Text color */}
                <ColorPicker
                    align="start"
                    value={editor.getAttributes('textStyle').color || '#000000'}
                    onChange={(c) => editor.chain().focus().setColor(c).run()}
                    onClear={() => editor.chain().focus().unsetColor().run()}
                    trigger={
                        <Button type="button" variant="ghost" size="icon" className="h-7 w-7 rounded-md" title="Text color">
                            <span className="flex flex-col items-center">
                                <Baseline className="h-3 w-3" />
                                <span className="h-0.5 w-3.5 rounded" style={{ backgroundColor: editor.getAttributes('textStyle').color || 'currentColor' }} />
                            </span>
                        </Button>
                    }
                />
                {/* Highlight */}
                <ColorPicker
                    align="start"
                    value={editor.getAttributes('highlight').color || '#fde047'}
                    onChange={(c) => editor.chain().focus().setHighlight({ color: c }).run()}
                    onClear={() => editor.chain().focus().unsetHighlight().run()}
                    trigger={
                        <Button type="button" variant="ghost" size="icon" className={cn('h-7 w-7 rounded-md', editor.isActive('highlight') && 'bg-muted')} title="Highlight">
                            <Highlighter className="h-3.5 w-3.5" />
                        </Button>
                    }
                />

                <ToolbarDivider />

                <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="Heading 1"><Heading1 className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2"><Heading2 className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Heading 3"><Heading3 className="h-3.5 w-3.5" /></ToolbarButton>

                <ToolbarDivider />

                <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet list"><List className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Ordered list"><ListOrdered className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote"><Quote className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} title="Code block"><Code className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal rule"><Minus className="h-3.5 w-3.5" /></ToolbarButton>

                <ToolbarDivider />

                <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Align left"><AlignLeft className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Align center"><AlignCenter className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Align right"><AlignRight className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('justify').run()} active={editor.isActive({ textAlign: 'justify' })} title="Justify"><AlignJustify className="h-3.5 w-3.5" /></ToolbarButton>

                <ToolbarDivider />

                <ToolbarButton onClick={setLink} active={editor.isActive('link')} title="Add link"><LinkIcon className="h-3.5 w-3.5" /></ToolbarButton>
                {editor.isActive('link') && (
                    <ToolbarButton onClick={() => editor.chain().focus().unsetLink().run()} title="Remove link"><Unlink className="h-3.5 w-3.5" /></ToolbarButton>
                )}
                <ImageMenu editor={editor} />

                <ToolbarDivider />

                <ToolbarButton onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()} title="Clear formatting"><RemoveFormatting className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo"><Undo className="h-3.5 w-3.5" /></ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo"><Redo className="h-3.5 w-3.5" /></ToolbarButton>
            </div>

            {/* Editor */}
            <EditorContent editor={editor} />
        </div>
    );
}
