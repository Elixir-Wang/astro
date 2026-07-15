import { describe, expect, it } from 'vitest'
import { getAstrolabePoint } from './astrolabeGeometry'

describe('getAstrolabePoint', () => {
  it('maps the twelve earthly branches around the wheel', () => {
    expect(getAstrolabePoint('子', 100, 72)).toEqual({ x: 100, y: 28 })
    expect(getAstrolabePoint('午', 100, 72)).toEqual({ x: 100, y: 172 })
    expect(getAstrolabePoint('卯', 100, 72)).toEqual({ x: 172, y: 100 })
    expect(getAstrolabePoint('酉', 100, 72)).toEqual({ x: 28, y: 100 })
  })
})
