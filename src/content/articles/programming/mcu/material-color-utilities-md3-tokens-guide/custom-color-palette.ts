import {
    TonalPalette,
    Hct,
    Blend,
    hexFromArgb,
    argbFromHex
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface CustomColorConfig {
    name: string
    valueHex: string
    blend: boolean
}

export interface CustomColorGroup {
    color: string
    onColor: string
    colorContainer: string
    onColorContainer: string
}

export interface CustomColorThemeResult {
    name: string
    light: CustomColorGroup
    dark: CustomColorGroup
}

/**
 * 業務自定義色專屬調色板與 4 大角色派生器
 */
export class CustomColorPaletteDeriver {
    /**
     * 派生自定義色並生成淺色/深色模式下的 4 大標準語義角色
     */
    static deriveCustomColor(
        config: CustomColorConfig,
        sourceSeedHex: string
    ): CustomColorThemeResult {
        const sourceSeedArgb = argbFromHex(sourceSeedHex)
        const designArgb = argbFromHex(config.valueHex)

        // 判定是否執行 CAM16 向量調和
        const effectiveArgb = config.blend
            ? Blend.harmonize(designArgb, sourceSeedArgb)
            : designArgb

        const hct = Hct.fromInt(effectiveArgb)
        const palette = TonalPalette.fromHueAndChroma(hct.hue, hct.chroma)

        // 淺色模式 Tone 映射規則
        const light: CustomColorGroup = {
            color: hexFromArgb(palette.tone(40)),
            onColor: hexFromArgb(palette.tone(100)),
            colorContainer: hexFromArgb(palette.tone(90)),
            onColorContainer: hexFromArgb(palette.tone(10))
        }

        // 深色模式 Tone 映射規則
        const dark: CustomColorGroup = {
            color: hexFromArgb(palette.tone(80)),
            onColor: hexFromArgb(palette.tone(20)),
            colorContainer: hexFromArgb(palette.tone(30)),
            onColorContainer: hexFromArgb(palette.tone(90))
        }

        return {
            name: config.name,
            light,
            dark
        }
    }
}
