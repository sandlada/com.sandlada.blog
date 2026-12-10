import { describe, it, expect } from 'vitest'
import { Hct, DynamicScheme, Variant } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { DtcgTokenExporter } from './dtcg-token-exporter.ts'

describe('DtcgTokenExporter (dtcg-token-exporter.ts)', () => {
    it('should export DTCG standard Design Tokens JSON structure from DynamicScheme', () => {
        const scheme = new DynamicScheme({
            sourceColorHct: Hct.from(250, 48, 60),
            variant: Variant.TONAL_SPOT,
            isDark: false,
            contrastLevel: 0.0
        })

        const tokens = DtcgTokenExporter.exportDtcg(scheme)

        expect(tokens.md).toBeDefined()
        expect(tokens.md.ref).toBeDefined()
        expect(tokens.md.sys).toBeDefined()

        const primaryRef = (tokens.md.ref as Record<string, any>).palette as Record<string, any>
        expect(primaryRef.primary['40'].$value).toMatch(/^#[0-9a-f]{6}$/i)
        expect(primaryRef.primary['40'].$type).toBe('color')

        const sysColor = (tokens.md.sys as Record<string, any>).color as Record<string, any>
        expect(sysColor.primary.$value).toMatch(/^#[0-9a-f]{6}$/i)
        expect(sysColor.surface.$value).toMatch(/^#[0-9a-f]{6}$/i)
    })
})
