import { describe, expect, it } from 'vitest'
import { assertPresent } from '../../src/shared/utils/assert-present'
import { toKebabCase } from '../../src/shared/utils/to-kebab-case'

describe('assertPresent', () => {
    it('returns the value when present', () => {
        expect(assertPresent('ok', 'missing')).toBe('ok')
        expect(assertPresent(0, 'missing')).toBe(0)
        expect(assertPresent(false, 'missing')).toBe(false)
    })

    it('throws with the provided message when null or undefined', () => {
        expect(() => assertPresent(null, 'Value must exist')).toThrow('Value must exist')
        expect(() => assertPresent(undefined, 'Value must exist')).toThrow('Value must exist')
    })
})

describe('toKebabCase', () => {
    it('converts camelCase, PascalCase, spaces, and underscores to kebab-case', () => {
        expect(toKebabCase('primaryContainer')).toBe('primary-container')
        expect(toKebabCase('SurfaceVariant')).toBe('surface-variant')
        expect(toKebabCase('hello_world test.case')).toBe('hello-world-test-case')
        expect(toKebabCase('')).toBe('')
    })
})
