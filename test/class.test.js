import { it, describe } from 'vitest'
import { createClass, getClass } from '../src/core/class'

describe('Class', () => {
  createClass('test', {
    getValue() {
      return 'value'
    },
  })
  it('Class', () => {
    const instance = getClass('test')
    expect(instance.getValue()).toBe('value')
  })
})
