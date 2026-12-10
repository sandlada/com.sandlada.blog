import {
    DynamicScheme,
    hexFromArgb
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface ElevationSurfaceToneMatrix {
    level0: number // surface
    level1: number // surfaceContainerLow
    level2: number // surfaceContainer
    level3: number // surfaceContainerHigh
    level4: number // surfaceContainerHighest
    level5: number // surfaceBright (or custom offset)
}

/**
 * 實體 Surface 容器高程階梯矩陣
 */
export class ElevationThemeMatrix {
    // 淺色模式下 Surface Container Tone 階梯常規基準 (Tone 逐漸降低/深化層級)
    static readonly LIGHT_TONE_STEPS: ElevationSurfaceToneMatrix = {
        level0: 98,
        level1: 96,
        level2: 94,
        level3: 92,
        level4: 90,
        level5: 88
    }

    // 深色模式下 Surface Container Tone 階梯常規基準 (Tone 逐漸升高/提亮層級)
    static readonly DARK_TONE_STEPS: ElevationSurfaceToneMatrix = {
        level0: 6,
        level1: 10,
        level2: 12,
        level3: 17,
        level4: 22,
        level5: 24
    }

    /**
     * 獲取當前 Scheme 實際計算輸出的 5 級容器色值
     */
    static resolveSurfaceContainers(scheme: DynamicScheme): {
        surfaceContainerLowest: string
        surfaceContainerLow: string
        surfaceContainer: string
        surfaceContainerHigh: string
        surfaceContainerHighest: string
    } {
        const c = (scheme as unknown as { colors: {
            surfaceContainerLowest(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; surfaceContainerLow(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; surfaceContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; surfaceContainerHigh(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; surfaceContainerHighest(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor
        } }).colors
        return {
            surfaceContainerLowest: hexFromArgb(c.surfaceContainerLowest().getArgb(scheme)),
            surfaceContainerLow: hexFromArgb(c.surfaceContainerLow().getArgb(scheme)),
            surfaceContainer: hexFromArgb(c.surfaceContainer().getArgb(scheme)),
            surfaceContainerHigh: hexFromArgb(c.surfaceContainerHigh().getArgb(scheme)),
            surfaceContainerHighest: hexFromArgb(c.surfaceContainerHighest().getArgb(scheme))
        }
    }
}
