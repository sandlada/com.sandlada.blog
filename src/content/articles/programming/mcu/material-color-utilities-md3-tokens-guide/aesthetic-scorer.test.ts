import { describe, it, expect } from 'vitest'
import { AestheticScorer } from './aesthetic-scorer.ts'

describe('AestheticScorer (aesthetic-scorer.ts)', () => {
    it('should score and extract ranked seed colors from quantized color histogram', () => {
        const colorMap = new Map<number, number>([
            [0xffff0000, 100],
            [0xff0000ff, 80],
            [0xff00ff00, 20]
        ])

        const seeds = AestheticScorer.score(colorMap, { desiredCount: 2 })
        expect(seeds.length).toBeGreaterThan(0)

        const inspection = AestheticScorer.inspectCandidate(seeds[0]!)
        expect(inspection.hex).toMatch(/^#[0-9a-f]{6}$/i)
        expect(inspection.hue).toBeGreaterThanOrEqual(0)
        expect(inspection.tone).toBeGreaterThanOrEqual(0)
    })

    it('should fallback to default MD3 purple when color map is empty', () => {
        const emptyMap = new Map<number, number>()
        const fallback = AestheticScorer.score(emptyMap)
        expect(fallback[0]).toBe(0xff6750a4)
    })
})
