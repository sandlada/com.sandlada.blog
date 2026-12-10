import { describe, it, expect } from 'vitest'
import { Hct, Variant } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { DynamicSchemeFactory } from './dynamic-scheme-factory.ts'

describe('DynamicSchemeFactory (dynamic-scheme-factory.ts)', () => {
    it('should create DynamicScheme with default options', () => {
        const scheme = DynamicSchemeFactory.createScheme({
            sourceColorHct: Hct.from(250, 48, 60)
        })

        expect(scheme).toBeDefined()
        expect(scheme.variant).toBe(Variant.TONAL_SPOT)
        expect(scheme.isDark).toBe(false)
        expect(scheme.contrastLevel).toBe(0.0)
    })

    it('should create DynamicScheme with specific variant and contrast level', () => {
        const scheme = DynamicSchemeFactory.createScheme({
            sourceColorHct: Hct.from(250, 48, 60),
            variant: Variant.FIDELITY,
            isDark: true,
            contrastLevel: 0.5
        })

        expect(scheme.variant).toBe(Variant.FIDELITY)
        expect(scheme.isDark).toBe(true)
        expect(scheme.contrastLevel).toBe(0.5)
    })
})
