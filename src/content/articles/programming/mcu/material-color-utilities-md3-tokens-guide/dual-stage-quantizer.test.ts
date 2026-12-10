import { describe, it, expect } from 'vitest'
import { DualStageQuantizer } from './dual-stage-quantizer.ts'

describe('DualStageQuantizer (dual-stage-quantizer.ts)', () => {
    it('should return empty map for empty pixel buffer', () => {
        const result = DualStageQuantizer.quantize(new Uint32Array(0))
        expect(result.size).toBe(0)
    })

    it('should quantize pixel array using Wu spatial split and Celebi k-means', () => {
        const pixels = new Uint32Array([
            0xffff0000, 0xffff0000, 0xffff0000,
            0xff00ff00, 0xff00ff00,
            0xff0000ff
        ])

        const map = DualStageQuantizer.quantize(pixels, 4)
        expect(map.size).toBeGreaterThan(0)
    })
})
