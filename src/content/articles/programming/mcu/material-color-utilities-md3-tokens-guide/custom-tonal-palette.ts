import {
    Hct,
    TonalPalette,
    hexFromArgb,
    argbFromHex
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface CustomToneOverride {
    tone: number
    hex: string
}

export interface BrandPaletteOptions {
    hue: number
    chroma: number
    overrides?: CustomToneOverride[]
}

/**
 * 自定義 TonalPalette 建構器與品牌色階自定義擴展
 */
export class CustomTonalPaletteBuilder {
    /**
     * 從自定義 Hue 與 Chroma 構建標準 TonalPalette
     */
    static fromHueAndChroma(hue: number, chroma: number): TonalPalette {
        return TonalPalette.fromHueAndChroma(hue, chroma)
    }

    /**
     * 從種子色彩十六進制值構建 TonalPalette
     */
    static fromHex(hex: string): TonalPalette {
        const argb = argbFromHex(hex)
        return TonalPalette.fromInt(argb)
    }

    /**
     * 構建自定義覆蓋色階的品牌調色板
     * 在標準 CAM16/HCT 計算基礎上，精確鎖定品牌關鍵色階
     */
    static createBrandPalette(options: BrandPaletteOptions): {
        basePalette: TonalPalette
        getTone: (tone: number) => number
        getToneHex: (tone: number) => string
    } {
        const { hue, chroma, overrides = [] } = options
        const basePalette = TonalPalette.fromHueAndChroma(hue, chroma)
        const overrideMap = new Map<number, number>()

        for (const item of overrides) {
            overrideMap.set(item.tone, argbFromHex(item.hex))
        }

        const getTone = (tone: number): number => {
            const overridden = overrideMap.get(tone)
            if (overridden !== undefined) {
                return overridden
            }
            return basePalette.tone(tone)
        }

        const getToneHex = (tone: number): string => {
            return hexFromArgb(getTone(tone))
        }

        return {
            basePalette,
            getTone,
            getToneHex
        }
    }
}
