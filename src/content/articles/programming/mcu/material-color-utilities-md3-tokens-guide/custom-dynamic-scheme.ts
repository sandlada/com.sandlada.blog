// @ts-ignore
import { Hct, DynamicScheme, DynamicColor, Variant, TonalPalette, ContrastCurve, hexFromArgb, argbFromHex } from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface CustomThemeConfig {
    brandPrimaryHex: string
    brandSecondaryHex: string
    brandTertiaryHex: string
    neutralHue?: number
    neutralChroma?: number
    isDark?: boolean
    contrastLevel?: number
}

/**
 * 自定義 DynamicScheme 與調色板依賴注入
 */
export class CustomDynamicSchemeBuilder {
    /**
     * 構建自定義調色板注入的 DynamicScheme
     */
    static buildCustomScheme(config: CustomThemeConfig): DynamicScheme {
        const {
            brandPrimaryHex,
            brandSecondaryHex,
            brandTertiaryHex,
            neutralHue = 240,
            neutralChroma = 4,
            isDark = false,
            contrastLevel = 0.0
        } = config

        const primaryHct = Hct.fromInt(argbFromHex(brandPrimaryHex))
        const secondaryHct = Hct.fromInt(argbFromHex(brandSecondaryHex))
        const tertiaryHct = Hct.fromInt(argbFromHex(brandTertiaryHex))

        const primaryPalette = TonalPalette.fromHueAndChroma(primaryHct.hue, primaryHct.chroma)
        const secondaryPalette = TonalPalette.fromHueAndChroma(secondaryHct.hue, secondaryHct.chroma)
        const tertiaryPalette = TonalPalette.fromHueAndChroma(tertiaryHct.hue, tertiaryHct.chroma)
        const neutralPalette = TonalPalette.fromHueAndChroma(neutralHue, neutralChroma)
        const neutralVariantPalette = TonalPalette.fromHueAndChroma(neutralHue, neutralChroma * 2)

        return new DynamicScheme({
            sourceColorHct: primaryHct,
            variant: Variant.FIDELITY,
            isDark,
            contrastLevel,
            specVersion: '2025',
            platform: 'phone',
            primaryPalette,
            secondaryPalette,
            tertiaryPalette,
            neutralPalette,
            neutralVariantPalette
        } as unknown as ConstructorParameters<typeof DynamicScheme>[0])
    }

    /**
     * 聲明依附於自定義 Scheme 的擴展語義 DynamicColor 節點
     */
    static createCustomSemanticRole(
        name: string,
        paletteSelector: (scheme: DynamicScheme) => TonalPalette
    ): DynamicColor {
        return DynamicColor.fromPalette({
            name,
            palette: paletteSelector,
            tone: (scheme) => (scheme.isDark ? 80 : 40),
            isBackground: false,
            background: (scheme) => (scheme as unknown as { colors: { surface(): DynamicColor } }).colors.surface(),
            contrastCurve: () => new ContrastCurve(3.0, 4.5, 7.0, 11.0)
        })
    }
}
