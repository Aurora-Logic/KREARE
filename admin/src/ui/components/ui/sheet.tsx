import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"

import { cn } from "../../lib/utils"
import { Button } from "./button"
import { XIcon } from "@phosphor-icons/react"
import { touchSafeFocusTarget, useBackToClose, useKeyboardLift, useSwipeToClose } from "./sheet-gestures"

function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        // Matched to the sheet it belongs to. At 150ms the backdrop finished
        // 230ms before the sheet arrived, which read as two separate events
        // rather than one surface coming forward.
        "fixed inset-0 z-50 bg-black/10 text-[13px]/relaxed transition-opacity duration-[250ms] ease-drawer data-ending-style:opacity-0 data-ending-style:duration-[200ms] data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  const popupRef = React.useRef<HTMLDivElement | null>(null)
  const closeRef = React.useRef<HTMLButtonElement | null>(null)
  const initialFocus = React.useCallback((openType: string) => touchSafeFocusTarget(popupRef.current, openType), [])
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        ref={popupRef}
        initialFocus={initialFocus}
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          // Motion: a sheet travels its own height (translate-*-full), not the
          // 40px nudge the preset shipped, on the iOS drawer curve. 250ms in,
          // 200ms out (380ms read as slow: "opening anything feels slow") —
          // the system getting out of the way should outpace the person
          // deciding to dismiss. transform and opacity only, so it stays off
          // the layout and paint path. `translate` is named with transform:
          // Tailwind's translate-*-full sets that property, and without it
          // in the list the sheet only faded in place instead of sliding.
          "fixed z-50 flex flex-col bg-popover bg-clip-padding text-[13px]/relaxed text-popover-foreground shadow-lg transition-[transform,translate,opacity] duration-[250ms] ease-drawer data-ending-style:opacity-0 data-ending-style:duration-[200ms] data-starting-style:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-full data-[side=bottom]:data-starting-style:translate-y-full data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-ending-style:-translate-x-full data-[side=left]:data-starting-style:-translate-x-full data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-ending-style:translate-x-full data-[side=right]:data-starting-style:translate-x-full data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=top]:data-ending-style:-translate-y-full data-[side=top]:data-starting-style:-translate-y-full",
          // The side sheets' default width as a plain `sm:` class, chosen by
          // the prop rather than a `data-[side=…]:sm:` variant, so a caller's
          // `sm:max-w-3xl` merges over it. Under the variant form the default
          // won on specificity and every document sheet that asked for
          // 3xl was quietly 384px wide.
          (side === "left" || side === "right") && "sm:max-w-sm",
          // A bottom sheet ends above the home bar (a spacer after its last
          // child, so a caller's own padding cannot remove it), and a phone
          // held sideways keeps it clear of the notch.
          side === "bottom" && "pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] after:h-[env(safe-area-inset-bottom)] after:shrink-0 after:content-['']",
          className
        )}
        {...props}
      >
        {side === "bottom" ? (
          // The grab handle: says the sheet can be pulled down to close.
          <span aria-hidden className="pointer-events-none absolute top-1.5 left-1/2 h-1 w-9 -translate-x-1/2 bg-foreground/15" />
        ) : null}
        {/* Closes the sheet for Back and for the swipe, the way its X does. */}
        <SheetPrimitive.Close ref={closeRef} hidden tabIndex={-1} aria-hidden data-own-target="" />
        {/* Inside the popup, so it exists only while the sheet is open:
            SheetContent itself renders even when the sheet is closed. */}
        <SheetGestures popupRef={popupRef} closeRef={closeRef} bottom={side === "bottom"} />
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-3 right-3"
                size="icon-sm"
              />
            }
          >
            <XIcon
            />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetGestures({
  popupRef,
  closeRef,
  bottom,
}: {
  popupRef: React.RefObject<HTMLDivElement | null>
  closeRef: React.RefObject<HTMLButtonElement | null>
  bottom: boolean
}) {
  useBackToClose(closeRef, popupRef)
  useSwipeToClose(popupRef, closeRef, bottom)
  useKeyboardLift(popupRef, bottom)
  return null
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      // pr-12 keeps a long title clear of the close button in the corner.
      className={cn("flex flex-col gap-0.5 p-4 pr-12", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "font-heading text-sm font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-[13px]/relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
