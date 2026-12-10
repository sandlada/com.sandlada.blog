import { describe, it, expect } from 'vitest'
import { CustomDynamicSchemeBuilder } from './custom-dynamic-scheme.ts'

describe('CustomDynamicSchemeBuilder (custom-dynamic-scheme.ts)', () => {
    it('should build custom DynamicScheme with injected brand colors', () => {
        const scheme = CustomDynamicSchemeBuilder.buildCustomScheme({
            brandPrimaryHex: '#6750a4',
            brandSecondaryHex: '#625b71',
            brandTertiaryHex: '#7d5260',
            neutralHue: 240,
            neutralChroma: 6,
            isDark: false
        })

        expect(scheme).toBeDefined()
        expect(scheme.isDark).toBe(false)
    })

    it('should create custom semantic dynamic color attached to custom scheme', () => {
        const scheme = CustomDynamicSchemeBuilder.buildCustomScheme({
            brandPrimaryHex: '#6750a4',
            brandSecondaryHex: '#625b71',
            brandTertiaryHex: '#7d5260',
            isDark: false
        })

        const customRole = CustomDynamicSchemeBuilder.createCustomSemanticRole('brandBadge', (s) => s.primaryPalette)
        const argb = customRole.getArgb(scheme)

        expect(argb).toBeTypeOf('number')
    })
})
