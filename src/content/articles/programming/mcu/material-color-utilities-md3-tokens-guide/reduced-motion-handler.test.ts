import { describe, it, expect, vi, afterEach } from 'vitest'
import { ReducedMotionHandler } from './reduced-motion-handler.ts'

describe('ReducedMotionHandler (reduced-motion-handler.ts)', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('should detect when user prefers reduced motion', () => {
        window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia
        expect(ReducedMotionHandler.isReducedMotion()).toBe(true)

        window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia
        expect(ReducedMotionHandler.isReducedMotion()).toBe(false)
    })

    it('should execute instant callback when motion is reduced, and animated callback otherwise', async () => {
        window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia

        const animatedFn = vi.fn().mockResolvedValue(undefined)
        const instantFn = vi.fn()

        await ReducedMotionHandler.executeAdaptiveTransition(animatedFn, instantFn)
        expect(instantFn).toHaveBeenCalled()
        expect(animatedFn).not.toHaveBeenCalled()

        window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia
        await ReducedMotionHandler.executeAdaptiveTransition(animatedFn, instantFn)
        expect(animatedFn).toHaveBeenCalled()
    })
})
