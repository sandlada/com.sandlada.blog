import { describe, it, expect } from 'vitest'
import { TypeDefinitionGenerator } from './type-definition-generator.ts'

describe('TypeDefinitionGenerator (type-definition-generator.ts)', () => {
    it('should generate valid TypeScript token declaration string', () => {
        const dts = TypeDefinitionGenerator.generateDeclaration()

        expect(dts).toContain('export type SystemColorRole')
        expect(dts).toContain('export type SystemColorCssVarName')
        expect(dts).toContain('export type MaterialThemeTokens')
        expect(dts).toContain('--md-sys-color-')
    })
})
