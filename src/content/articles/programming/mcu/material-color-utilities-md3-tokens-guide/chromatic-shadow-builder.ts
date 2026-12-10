export interface ElevationLevelConfig {
    keyOffset: string
    keyBlur: string
    keyOpacity: number
    ambientOffset: string
    ambientBlur: string
    ambientOpacity: number
}

/**
 * 色彩化雙層高程陰影生成器
 */
export class ChromaticShadowBuilder {
    private static elevationLevels: Record<number, ElevationLevelConfig> = {
        1: {
            keyOffset: '0px 1px',
            keyBlur: '2px',
            keyOpacity: 0.15,
            ambientOffset: '0px 1px',
            ambientBlur: '3px 1px',
            ambientOpacity: 0.06
        },
        2: {
            keyOffset: '0px 1px',
            keyBlur: '2px',
            keyOpacity: 0.15,
            ambientOffset: '0px 2px',
            ambientBlur: '6px 2px',
            ambientOpacity: 0.08
        },
        3: {
            keyOffset: '0px 1px',
            keyBlur: '3px',
            keyOpacity: 0.18,
            ambientOffset: '0px 4px',
            ambientBlur: '8px 3px',
            ambientOpacity: 0.10
        },
        4: {
            keyOffset: '0px 2px',
            keyBlur: '3px',
            keyOpacity: 0.18,
            ambientOffset: '0px 6px',
            ambientBlur: '10px 4px',
            ambientOpacity: 0.12
        },
        5: {
            keyOffset: '0px 4px',
            keyBlur: '4px',
            keyOpacity: 0.20,
            ambientOffset: '0px 8px',
            ambientBlur: '12px 6px',
            ambientOpacity: 0.14
        }
    }

    /**
     * 生成雙層環境色彩化陰影 CSS 聲明
     * @param level 高程等級 (1~5)
     * @param tintColorVarName 混入環境陰影的 CSS 變數名稱 (默認為 --md-sys-color-primary)
     */
    static buildElevationShadow(
        level: number,
        tintColorVarName: string = '--md-sys-color-primary'
    ): string {
        const config = this.elevationLevels[level] ?? this.elevationLevels[1]!
        const keyShadow = `${config.keyOffset} ${config.keyBlur} rgba(0, 0, 0, ${config.keyOpacity})`
        const ambientTintPercentage = Math.round(config.ambientOpacity * 100)
        const ambientShadow = `${config.ambientOffset} ${config.ambientBlur} color-mix(in srgb, var(${tintColorVarName}) ${ambientTintPercentage}%, transparent)`

        return `${keyShadow}, ${ambientShadow}`
    }
}
