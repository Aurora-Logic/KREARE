import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-[13px] font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform,scale] outline-none select-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        // The last step of something that cannot be undone: a solid red, so
        // it never reads as the same weight as Cancel beside it.
        "destructive-solid": "bg-destructive-solid text-white hover:bg-destructive-solid/90",
        link: "text-primary underline-offset-4 hover:underline",
        // "Clear filters" and the like: a quiet action in the accent colour.
        clear: "text-primary hover:bg-primary/10 hover:text-primary aria-expanded:bg-primary/10",
      },
      /*
       * `min-w-11` on a coarse pointer, beside the `::after` growth.
       *
       * The pseudo-element grows the hit area vertically only
       * (`-inset-y-*`), which is right for a text button: it is already wider
       * than 44. It is wrong for one that renders icon-only on a phone -- a
       * `hidden sm:inline` label leaves the icon in text-size padding, giving
       * 36 wide by 44 tall, and the vertical-only growth never touches the
       * short side. Growing the pseudo horizontally instead would have let
       * neighbouring buttons in a group overlap and steal each other's taps,
       * so the control genuinely becomes 44 wide rather than merely claiming
       * the space. A button with a label is already wider and is unaffected.
       *
       * The icon sizes below need none of this: they use `-inset-[N]`, which
       * is both axes, because they are square to begin with.
       */
      size: {
        default:
          "h-8 gap-1.5 px-2.5 pointer-coarse:min-w-11 pointer-coarse:after:-inset-y-[7px] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-md px-2 pointer-coarse:min-w-11 pointer-coarse:after:-inset-y-[11px] text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-md px-2.5 pointer-coarse:min-w-11 pointer-coarse:after:-inset-y-[9px] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 pointer-coarse:min-w-11 pointer-coarse:after:-inset-y-[5px] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8 pointer-coarse:after:-inset-[7px]",
        "icon-xs": "size-6 rounded-md pointer-coarse:after:-inset-[11px] [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 rounded-md pointer-coarse:after:-inset-[9px]",
        "icon-lg": "size-9 pointer-coarse:after:-inset-[5px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/*
 * On a phone a text button is drawn a step taller with 14px words: 36px for
 * the default, 32 for sm, 40 for lg, each still growing to a 44px target
 * through its ::after. The desktop's 28-32px boxes of 12px type read as
 * fiddly under a thumb, while a 44px box reads as bulky; this is the size
 * between. Phones only (below md, touch): tablets and desktops keep theirs.
 *
 * Applied here rather than in the variants so a caller that sets its own
 * height or type size (a tile, the bottom bar, a button inside a field) keeps
 * it: a prefixed class would otherwise beat the caller's plain one.
 */
const PHONE_SIZE: Partial<Record<NonNullable<VariantProps<typeof buttonVariants>["size"]>, string>> = {
  default: "max-md:pointer-coarse:h-9 max-md:pointer-coarse:text-sm max-md:pointer-coarse:after:-inset-y-1",
  sm: "max-md:pointer-coarse:h-8 max-md:pointer-coarse:text-sm max-md:pointer-coarse:after:-inset-y-1.5",
  lg: "max-md:pointer-coarse:h-10 max-md:pointer-coarse:text-sm max-md:pointer-coarse:after:-inset-y-0.5",
}
const OWN_SIZE = /(^|\s)([\w[\]-]+:)*(h-|size-|text-(xs|sm|base|lg|\[))/

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  const ownSize = typeof className === "string" && OWN_SIZE.test(className)
  return (
    <ButtonPrimitive
      data-slot="button"
      // The coarse-pointer floor in index.css excludes controls that grow
      // their own 44px target by this attribute, not by data-slot: a Button
      // rendered through a PopoverTrigger or SheetTrigger `render` prop gets
      // the trigger's data-slot instead and fell into the floor as a 44px box.
      data-own-target=""
      className={cn(buttonVariants({ variant, size, className }), !ownSize && size !== null && PHONE_SIZE[size])}
      {...props}
    />
  )
}

export { Button, buttonVariants }
