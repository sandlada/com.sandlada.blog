import {
    Hct,
    DynamicScheme,
    Variant,
    TonalPalette
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface SchemeCreationOptions {
    sourceColorHct: Hct
    variant?: Variant
    isDark?: boolean
    contrastLevel?: number
    primaryPalette?: TonalPalette
    secondaryPalette?: TonalPalette
    tertiaryPalette?: TonalPalette
    neutralPalette?: TonalPalette
    neutralVariantPalette?: TonalPalette
    errorPalette?: TonalPalette
}

/**
 * DynamicScheme 工廠：直接傳遞 Variant 枚舉與調色板依賴，杜絕冗餘 switch-case
 */
export class DynamicSchemeFactory {
    /**
     * 透過 DynamicSchemeOptions 直接實例化，消除子類分發開銷與字串拼寫風險
     */
    static createScheme(options: SchemeCreationOptions): DynamicScheme {
        const {
            sourceColorHct,
            variant = Variant.TONAL_SPOT,
            isDark = false,
            contrastLevel = 0.0,
            primaryPalette,
            secondaryPalette,
            tertiaryPalette,
            neutralPalette,
            neutralVariantPalette,
            errorPalette
        } = options

        return new DynamicScheme({
            sourceColorHct,
            variant,
            isDark,
            contrastLevel,
            specVersion: '2025',
            platform: 'phone',
            ...(primaryPalette ? { primaryPalette } : {}),
            ...(secondaryPalette ? { secondaryPalette } : {}),
            ...(tertiaryPalette ? { tertiaryPalette } : {}),
            ...(neutralPalette ? { neutralPalette } : {}),
            ...(neutralVariantPalette ? { neutralVariantPalette } : {}),
            ...(errorPalette ? { errorPalette } : {})
        } as unknown as ConstructorParameters<typeof DynamicScheme>[0])
    }
}
