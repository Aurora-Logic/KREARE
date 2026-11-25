import { useEffect, type RefObject } from "react"

/**
 * Where focus goes when a dialog or sheet opens. On a touch screen it is the
 * surface itself, never its first text box: focusing a field there raises the
 * keyboard over half the dialog before anyone has read it. Base UI already
 * does this when the opening tap is seen as a touch, but a dialog opened from
 * a menu item or by the page itself arrives without that, and Android raised
 * the keyboard for the hold and note dialogs. A mouse user, or anyone who
 * opened it from the keyboard, still lands in the first field.
 */
export function touchSafeFocusTarget(popup: HTMLElement | null, openType?: string): boolean | HTMLElement {
  // Opened from a keyboard (an iPad's ⌘K): the person is typing, so the field.
  if (openType === "keyboard") return true
  if (typeof window === "undefined" || !window.matchMedia("(pointer: coarse)").matches) return true
  return popup ?? true
}

/*
 * What a sheet on a phone is expected to do beyond opening and closing:
 * go away with the phone's Back, go away when pulled down, and stay above
 * the keyboard. Each is a hook on the sheet's popup element and a hidden
 * close button (clicking it closes the sheet the way its own X does, so the
 * owner's onOpenChange hears about it like any other close).
 */

// A phone: where sheets come up from the bottom and Back is how people leave.
const phone = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse) and (max-width: 767px)").matches

// How many sheets have a history entry right now. Each entry is marked with
// its depth, so Back closes only the top one.
let depth = 0
type Marked = { __sheet?: number } | null
const markOf = (state: unknown): number => {
  const mark = (state as Marked)?.__sheet
  return typeof mark === "number" ? mark : 0
}

// An entry left behind by a sheet that closed because someone followed a
// link inside it (the link's page was pushed on top of the entry). Back from
// that page lands on the leftover; step over it rather than make Back need
// two presses.
if (typeof window !== "undefined") {
  window.addEventListener("popstate", (event) => {
    if (markOf(event.state) > depth) window.history.back()
  })
}

/**
 * Back (the phone's button, the browser's arrow, a swipe from the edge)
 * closes the sheet instead of leaving the screen. Mount it only while the
 * sheet is open: it adds one history entry for the open sheet and takes it
 * off again when the sheet closes.
 */
export function useBackToClose(closeRef: RefObject<HTMLButtonElement | null>, popupRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!phone()) return
    let mine = 0
    // Deferred, so React's development double-mount pushes once, not twice.
    const timer = window.setTimeout(() => {
      depth += 1
      mine = depth
      window.history.pushState({ ...(window.history.state as object | null), __sheet: mine }, "")
    }, 0)
    const onPop = (event: PopStateEvent) => {
      if (mine !== 0 && markOf(event.state) < mine) {
        mine = 0
        depth -= 1
        const popup = popupRef.current
        if (popup?.hasAttribute("data-ending-style") || popup?.hasAttribute("data-closed")) {
          // Already closing when the step back came: the screen closed the
          // sheet and stepped back itself (navigate(-1), as the policy
          // editor does). That step landed on this sheet's entry, so carry
          // it on to where the screen meant to go.
          window.history.back()
        } else {
          closeRef.current?.click()
        }
      }
    }
    window.addEventListener("popstate", onPop)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("popstate", onPop)
      if (mine === 0) return
      depth -= 1
      // Closed some other way (X, a button, the backdrop): take the entry
      // back off, unless a link inside already moved on to a new page.
      if (markOf(window.history.state) === mine) window.history.back()
    }
  }, [closeRef, popupRef])
}

/** A bottom sheet follows a finger dragging it down by its top edge, and closes when let go far enough or fast enough. */
export function useSwipeToClose(popupRef: RefObject<HTMLElement | null>, closeRef: RefObject<HTMLButtonElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = popupRef.current
    if (!enabled || !el) return
    let startY = 0
    let startAt = 0
    let moved = 0
    let tracking = false
    let dragging = false
    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      const touch = event.touches[0]
      const target = event.target instanceof Element ? event.target : null
      // The grab zone: the handle and the header, never a control in it.
      const fromTop = touch.clientY - el.getBoundingClientRect().top
      if (!target || (fromTop > 72 && !target.closest('[data-slot="sheet-header"]'))) return
      if (target.closest('button, a, input, textarea, select, [role="button"], [role="tab"], [contenteditable="true"]')) return
      tracking = true
      dragging = false
      startY = touch.clientY
      startAt = event.timeStamp
      moved = 0
    }
    const onMove = (event: TouchEvent) => {
      if (!tracking) return
      moved = Math.max(0, event.touches[0].clientY - startY)
      if (!dragging && moved > 6) {
        dragging = true
        el.style.transition = "none"
      }
      if (dragging) {
        event.preventDefault()
        el.style.transform = `translateY(${String(moved)}px)`
      }
    }
    const onEnd = (event: TouchEvent) => {
      if (!tracking) return
      tracking = false
      if (!dragging) return
      dragging = false
      const speed = moved / Math.max(1, event.timeStamp - startAt)
      el.style.transition = ""
      if (moved > Math.min(120, el.offsetHeight * 0.3) || speed > 0.6) {
        // Out from where the finger left it: the dragged offset stays (until
        // the sheet unmounts) and the sheet's own exit slide adds its height
        // on top, so it never snaps back up first.
        closeRef.current?.click()
      } else {
        el.style.transform = ""
      }
    }
    el.addEventListener("touchstart", onStart, { passive: true })
    el.addEventListener("touchmove", onMove, { passive: false })
    el.addEventListener("touchend", onEnd)
    el.addEventListener("touchcancel", onEnd)
    return () => {
      el.removeEventListener("touchstart", onStart)
      el.removeEventListener("touchmove", onMove)
      el.removeEventListener("touchend", onEnd)
      el.removeEventListener("touchcancel", onEnd)
    }
  }, [popupRef, closeRef, enabled])
}

/**
 * A bottom sheet sits on the keyboard rather than behind it. The keyboard
 * shrinks the visual viewport but not the layout one a fixed sheet is pinned
 * to, so the sheet is lifted by the difference and kept no taller than what
 * is left. Nothing changes while no keyboard is up.
 */
export function useKeyboardLift(popupRef: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = popupRef.current
    const viewport = window.visualViewport
    if (!enabled || !el || !viewport) return
    const update = () => {
      const covered = document.documentElement.clientHeight - (viewport.height + viewport.offsetTop)
      if (covered > 80) {
        el.style.bottom = `${String(Math.round(covered))}px`
        el.style.maxHeight = `${String(Math.round(viewport.height - 8))}px`
      } else {
        el.style.bottom = ""
        el.style.maxHeight = ""
      }
    }
    viewport.addEventListener("resize", update)
    viewport.addEventListener("scroll", update)
    update()
    return () => {
      viewport.removeEventListener("resize", update)
      viewport.removeEventListener("scroll", update)
    }
  }, [popupRef, enabled])
}
