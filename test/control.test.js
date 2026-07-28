import { it, describe } from 'vitest'
import { createControl, initControls } from '../src/core/control'

describe('Control', () => {
  createControl('button', {
    create() {
      this.element.addClass('button')
      this.element.attr('aria-label', 'button')
    },
  })
  it('initControls', () => {
    const element = document.createElement('div')
    element.setAttribute('control', 'button')
    document.body.appendChild(element)
    initControls(document.body)
    expect(element.classList.contains('button')).toBe(true)
  })
})
