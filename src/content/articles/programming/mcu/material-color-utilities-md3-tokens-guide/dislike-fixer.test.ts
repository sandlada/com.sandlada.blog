import { describe, it, expect } from 'vitest'
import { Hct } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { DislikeFixer } from './dislike-fixer.ts'

describe('DislikeFixer (dislike-fixer.ts)', () => {
    it('should detect disliked colors in the dark yellow-green range', () => {
        const dislikedHct = Hct.from(100, 30, 50)
        expect(DislikeFixer.isDisliked(dislikedHct)).toBe(true)

        const fixed = DislikeFixer.fixIfDisliked(dislikedHct)
        expect(fixed.tone).toBeCloseTo(70, 0)
    })

    it('should pass through non-disliked colors without change', () => {
        const likedHct = Hct.from(240, 40, 50)
        expect(DislikeFixer.isDisliked(likedHct)).toBe(false)
        expect(DislikeFixer.fixIfDisliked(likedHct).tone).toBeCloseTo(50, 0)
    })

    it('should fix ARGB input convenience method', () => {
        const dislikedArgb = Hct.from(100, 30, 50).toInt()
        const fixedArgb = DislikeFixer.fixArgbIfDisliked(dislikedArgb)
        const fixedHct = Hct.fromInt(fixedArgb)

        expect(fixedHct.tone).toBeCloseTo(70, 0)
    })
})
