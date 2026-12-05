// Esc presses an app component has already used, such as the resources overlay
// closing on Esc. QuickExit skips these, so the first Esc closes the overlay and the
// next one leaves the site. Only code in this bundle can add to the set. Nothing
// outside the app, such as an extension calling preventDefault, can switch the exit off.
const consumed = new WeakSet()

export function consumeEscape(event) {
  consumed.add(event)
}

export function isEscapeConsumed(event) {
  return consumed.has(event)
}
