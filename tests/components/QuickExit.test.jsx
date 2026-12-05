import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import QuickExit from '../../src/components/QuickExit'
import { consumeEscape } from '../../src/utils/escapeKey'

describe('QuickExit', () => {
  let replaceSpy

  beforeEach(() => {
    replaceSpy = vi.fn()
    Object.defineProperty(window, 'location', {
      value: { replace: replaceSpy },
      writable: true,
    })
  })

  it('renders exit button with accessible label', () => {
    render(<QuickExit />)
    const btn = screen.getByRole('button', { name: /leave this site/i })
    expect(btn).toBeInTheDocument()
  })

  it('redirects to google on click using location.replace', () => {
    render(<QuickExit />)
    fireEvent.click(screen.getByRole('button', { name: /leave this site/i }))
    expect(replaceSpy).toHaveBeenCalledWith('https://www.google.com/search?q=hard%20boiled%20egg%20time%20chart')
  })

  it('redirects on Escape key press', () => {
    render(<QuickExit />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(replaceSpy).toHaveBeenCalledWith('https://www.google.com/search?q=hard%20boiled%20egg%20time%20chart')
  })

  it('clears saved preferences from localStorage so they leave no trace of the visit', () => {
    localStorage.setItem('theme', 'dark')
    localStorage.setItem('pwa-install-dismissed', '1')
    render(<QuickExit />)
    fireEvent.click(screen.getByRole('button', { name: /leave this site/i }))
    expect(localStorage.length).toBe(0)
  })

  it('still clears localStorage and exits when sessionStorage throws', () => {
    localStorage.setItem('theme', 'dark')
    const blocked = vi.spyOn(Storage.prototype, 'clear').mockImplementation(() => {
      throw new DOMException('storage blocked', 'SecurityError')
    })
    render(<QuickExit />)
    fireEvent.click(screen.getByRole('button', { name: /leave this site/i }))
    expect(blocked).toHaveBeenCalled()
    expect(localStorage.length).toBe(0)
    expect(replaceSpy).toHaveBeenCalled()
    blocked.mockRestore()
  })

  it('does not call the history API, which throws for cross-origin URLs and cannot scrub anything', () => {
    const pushSpy = vi.spyOn(window.history, 'pushState')
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState')
    render(<QuickExit />)
    fireEvent.click(screen.getByRole('button', { name: /leave this site/i }))
    expect(pushSpy).not.toHaveBeenCalled()
    expect(replaceStateSpy).not.toHaveBeenCalled()
    expect(replaceSpy).toHaveBeenCalled()
    pushSpy.mockRestore()
    replaceStateSpy.mockRestore()
  })

  it('does not exit when an app component has consumed the Escape, such as an overlay closing', () => {
    const claim = (e) => { if (e.key === 'Escape') consumeEscape(e) }
    window.addEventListener('keydown', claim, true)
    try {
      render(<QuickExit />)
      fireEvent.keyDown(document.body, { key: 'Escape' })
      expect(replaceSpy).not.toHaveBeenCalled()
    } finally {
      window.removeEventListener('keydown', claim, true)
    }
  })

  it('still exits when code outside the app, such as an extension, calls preventDefault on Escape', () => {
    const outsider = (e) => { if (e.key === 'Escape') e.preventDefault() }
    window.addEventListener('keydown', outsider, true)
    try {
      render(<QuickExit />)
      fireEvent.keyDown(document.body, { key: 'Escape' })
      expect(replaceSpy).toHaveBeenCalledTimes(1)
    } finally {
      window.removeEventListener('keydown', outsider, true)
    }
  })

  describe('Escape while typing', () => {
    it.each([
      ['textarea', () => document.createElement('textarea')],
      ['text input', () => Object.assign(document.createElement('input'), { type: 'text' })],
    ])('does not exit from a %s; the first Esc leaves the field, the second exits', (_, make) => {
      render(<QuickExit />)
      const field = document.body.appendChild(make())
      field.focus()

      fireEvent.keyDown(field, { key: 'Escape' })
      expect(replaceSpy).not.toHaveBeenCalled()
      expect(document.activeElement).not.toBe(field)

      fireEvent.keyDown(document.activeElement, { key: 'Escape' })
      expect(replaceSpy).toHaveBeenCalledTimes(1)
      field.remove()
    })

    it('ignores Escape during IME composition and keeps focus in the field', () => {
      render(<QuickExit />)
      const field = document.body.appendChild(document.createElement('textarea'))
      field.focus()
      fireEvent.keyDown(field, { key: 'Escape', isComposing: true })
      expect(replaceSpy).not.toHaveBeenCalled()
      expect(document.activeElement).toBe(field)
      field.remove()
    })

    it('still exits on the first Escape from a non-text control such as a button', () => {
      render(<QuickExit />)
      const btn = screen.getByRole('button', { name: /leave this site/i })
      btn.focus()
      fireEvent.keyDown(btn, { key: 'Escape' })
      expect(replaceSpy).toHaveBeenCalledTimes(1)
    })
  })
})
