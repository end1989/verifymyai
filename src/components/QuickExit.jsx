import { useEffect } from 'react'
import { isEscapeConsumed } from '../utils/escapeKey'

// A boring, ordinary Google search as a visual "shield".
const SAFE_URL = `https://www.google.com/search?q=${encodeURIComponent('hard boiled egg time chart')}`

// <input> types you don't type into: Esc on these is not part of typing.
const NON_TEXT_INPUT_TYPES = new Set([
  'button', 'checkbox', 'color', 'file', 'image', 'radio', 'range', 'reset', 'submit',
])

function isTextEntry(el) {
  if (!el || !el.tagName) return false
  if (el.isContentEditable) return true
  if (el.tagName === 'TEXTAREA') return true
  if (el.tagName === 'INPUT') return !NON_TEXT_INPUT_TYPES.has(el.type)
  return false
}

function quickExit() {
  // Saved preferences (theme, install-prompt dismissal) are evidence of a past visit.
  // Separate try blocks: storage that is blocked and throws must not skip the other.
  try { sessionStorage.clear() } catch { /* ignore */ }
  try { localStorage.clear() } catch { /* ignore */ }

  // Replace this tab's current history entry, so the back button doesn't return here.
  // That is all a web page can do. No browser API lets a site remove its visit from
  // the browser's history list, and history.pushState/replaceState throw a
  // SecurityError for a cross-origin URL like this one. TrustPact tells users so.
  window.location.replace(SAFE_URL)
}

export default function QuickExit() {
  useEffect(() => {
    function handleKey(e) {
      // A component that uses Esc itself (the resources overlay closes on it) handles
      // the key first and marks it with consumeEscape; leave that press to it. Not
      // e.defaultPrevented: code outside the app, such as an extension, can set that.
      if (e.key !== 'Escape' || e.isComposing || isEscapeConsumed(e)) return
      // In a text field Esc is often reflex (dismissing autocomplete, say), and exiting
      // would destroy the audit in progress. The first Esc leaves the field; with focus
      // out of it, the next Esc exits.
      if (isTextEntry(e.target)) {
        e.target.blur()
        return
      }
      quickExit()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <button
      onClick={quickExit}
      aria-label="Leave this site quickly -- jumps to a generic Google search"
      className="group relative flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold uppercase tracking-wider transition-all hover:scale-105 active:scale-95 shadow-sm"
    >
      {/* Shield icon */}
      <svg viewBox="0 0 80 96" className="w-4 h-5 shrink-0" aria-hidden="true">
        <path
          d="M40 2 L78 14 L78 52 Q78 72 40 94 Q2 72 2 52 L2 14 Z"
          className="fill-white/90"
        />
      </svg>
      <span>Exit</span>
      <kbd className="ml-1 text-[10px] font-mono text-red-200 font-normal hidden sm:inline">(Esc)</kbd>
    </button>
  )
}
