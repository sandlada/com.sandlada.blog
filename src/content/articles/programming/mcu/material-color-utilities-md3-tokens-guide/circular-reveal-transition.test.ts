import { describe, it, expect, vi } from 'vitest'
import { CircularRevealTransition } from './circular-reveal-transition.ts'

describe('CircularRevealTransition (circular-reveal-transition.ts)', () => {
    it('should calculate outer viewport hypotenuse distance', () => {
        const radius = CircularRevealTransition.calculateMaxRadius(0, 0, 100, 100)
        expect(radius).toBeCloseTo(Math.hypot(100, 100), 1)

        const centerRadius = CircularRevealTransition.calculateMaxRadius(50, 50, 100, 100)
        expect(centerRadius).toBeCloseTo(Math.hypot(50, 50), 1)
    })

    it('should fallback gracefully to updateCallback when View Transitions API is unsupported', async () => {
        const updateCb = vi.fn()
        await CircularRevealTransition.startReveal({ clientX: 30, clientY: 40 }, updateCb)
        expect(updateCb).toHaveBeenCalled()
    })
})
