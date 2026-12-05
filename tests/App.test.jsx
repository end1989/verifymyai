import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from '../src/App'

describe('App: Escape with the resources overlay open', () => {
  let replaceSpy

  beforeEach(() => {
    replaceSpy = vi.fn()
    Object.defineProperty(window, 'location', {
      value: { replace: replaceSpy },
      writable: true,
    })
  })

  it('first Escape closes the overlay without leaving the site; the next Escape exits', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    expect(screen.getByRole('dialog', { name: /crisis resources/i })).toBeInTheDocument()

    fireEvent.keyDown(document.activeElement, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: /crisis resources/i })).not.toBeInTheDocument()
    expect(replaceSpy).not.toHaveBeenCalled()

    fireEvent.keyDown(document.activeElement, { key: 'Escape' })
    expect(replaceSpy).toHaveBeenCalledTimes(1)
  })
})
