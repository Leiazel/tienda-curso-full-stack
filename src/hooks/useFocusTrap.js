import { useEffect } from 'react'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'iframe',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function getFocusableElements(container) {
  if (!container) return []
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.disabled || el.tabIndex < 0) return false
    if (el.getClientRects().length === 0) return false
    if (window.getComputedStyle(el).visibility === 'hidden') return false
    const hiddenAncestor = el.closest('[inert], [aria-hidden="true"]')
    if (hiddenAncestor && hiddenAncestor !== container && container.contains(hiddenAncestor)) {
      return false
    }
    return true
  })
}

function focusFirstOrContainer(container) {
  const focusables = getFocusableElements(container)
  if (focusables.length > 0) {
    focusables[0].focus({ preventScroll: true })
    return
  }
  if (!container.hasAttribute('tabindex')) {
    container.setAttribute('tabindex', '-1')
  }
  container.focus({ preventScroll: true })
}

export default function useFocusTrap(containerRef, isOpen) {
  useEffect(() => {
    if (!isOpen) return undefined

    const container = containerRef.current
    if (!container) return undefined

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    focusFirstOrContainer(container)

    const handleKeyDown = (event) => {
      if (event.key !== 'Tab') return

      const focusables = getFocusableElements(container)
      if (focusables.length === 0) {
        event.preventDefault()
        container.focus({ preventScroll: true })
        return
      }

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || active === container || !container.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !container.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            if (!container.contains(document.activeElement)) {
              focusFirstOrContainer(container)
            }
          })
        : null

    document.addEventListener('keydown', handleKeyDown)
    observer?.observe(container, { childList: true, subtree: true })

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      observer?.disconnect()
      if (
        previousFocus &&
        previousFocus !== document.body &&
        document.contains(previousFocus) &&
        previousFocus.getClientRects().length > 0
      ) {
        previousFocus.focus({ preventScroll: true })
      }
    }
  }, [containerRef, isOpen])
}

export { useFocusTrap }
