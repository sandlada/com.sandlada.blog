import {
    blueFromArgb,
    DynamicColor,
    DynamicScheme,
    greenFromArgb,
    hexFromArgb,
    redFromArgb
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface ThemeCompilerOptions {
    selector?: string
    includeDisplayP3?: boolean
}

/**
 * 現代 CSS 雙軌生成編譯器 — 2025 全量（specVersion:'2025'）
 * 廢棄 MaterialDynamicColors.xxx 靜態，改用 scheme.colors.xxx() 實例，確保 2025 色溫/對比度正確
 */
export class CssThemeCompiler {
    private static getStandardRoles(scheme: DynamicScheme): Array<{ token: string; dynamicColor: DynamicColor | undefined }> {
        const c = (scheme as unknown as { colors: {
            primary(): DynamicColor; onPrimary(): DynamicColor; primaryContainer(): DynamicColor; onPrimaryContainer(): DynamicColor; primaryFixed(): DynamicColor; primaryFixedDim(): DynamicColor; onPrimaryFixed(): DynamicColor; onPrimaryFixedVariant(): DynamicColor; primaryDim(): DynamicColor; inversePrimary(): DynamicColor
            secondary(): DynamicColor; onSecondary(): DynamicColor; secondaryContainer(): DynamicColor; onSecondaryContainer(): DynamicColor; secondaryFixed(): DynamicColor; secondaryFixedDim(): DynamicColor; onSecondaryFixed(): DynamicColor; onSecondaryFixedVariant(): DynamicColor; secondaryDim(): DynamicColor
            tertiary(): DynamicColor; onTertiary(): DynamicColor; tertiaryContainer(): DynamicColor; onTertiaryContainer(): DynamicColor; tertiaryFixed(): DynamicColor; tertiaryFixedDim(): DynamicColor; onTertiaryFixed(): DynamicColor; onTertiaryFixedVariant(): DynamicColor; tertiaryDim(): DynamicColor
            error(): DynamicColor; onError(): DynamicColor; errorContainer(): DynamicColor; onErrorContainer(): DynamicColor; errorDim(): DynamicColor
            background(): DynamicColor; onBackground(): DynamicColor
            surface(): DynamicColor; surfaceDim(): DynamicColor; surfaceBright(): DynamicColor; surfaceContainerLowest(): DynamicColor; surfaceContainerLow(): DynamicColor; surfaceContainer(): DynamicColor; surfaceContainerHigh(): DynamicColor; surfaceContainerHighest(): DynamicColor; surfaceVariant(): DynamicColor; onSurface(): DynamicColor; onSurfaceVariant(): DynamicColor; inverseSurface(): DynamicColor; inverseOnSurface(): DynamicColor; outline(): DynamicColor; outlineVariant(): DynamicColor; shadow(): DynamicColor; scrim(): DynamicColor; surfaceTint(): DynamicColor
        } }).colors
        return [
            { token: '--md-sys-color-primary', dynamicColor: c.primary() },
            { token: '--md-sys-color-on-primary', dynamicColor: c.onPrimary() },
            { token: '--md-sys-color-primary-container', dynamicColor: c.primaryContainer() },
            { token: '--md-sys-color-on-primary-container', dynamicColor: c.onPrimaryContainer() },
            { token: '--md-sys-color-primary-fixed', dynamicColor: c.primaryFixed() },
            { token: '--md-sys-color-primary-fixed-dim', dynamicColor: c.primaryFixedDim() },
            { token: '--md-sys-color-on-primary-fixed', dynamicColor: c.onPrimaryFixed() },
            { token: '--md-sys-color-on-primary-fixed-variant', dynamicColor: c.onPrimaryFixedVariant() },
            { token: '--md-sys-color-primary-dim', dynamicColor: c.primaryDim() },
            { token: '--md-sys-color-inverse-primary', dynamicColor: c.inversePrimary() },
            { token: '--md-sys-color-secondary', dynamicColor: c.secondary() },
            { token: '--md-sys-color-on-secondary', dynamicColor: c.onSecondary() },
            { token: '--md-sys-color-secondary-container', dynamicColor: c.secondaryContainer() },
            { token: '--md-sys-color-on-secondary-container', dynamicColor: c.onSecondaryContainer() },
            { token: '--md-sys-color-secondary-fixed', dynamicColor: c.secondaryFixed() },
            { token: '--md-sys-color-secondary-fixed-dim', dynamicColor: c.secondaryFixedDim() },
            { token: '--md-sys-color-on-secondary-fixed', dynamicColor: c.onSecondaryFixed() },
            { token: '--md-sys-color-on-secondary-fixed-variant', dynamicColor: c.onSecondaryFixedVariant() },
            { token: '--md-sys-color-secondary-dim', dynamicColor: c.secondaryDim() },
            { token: '--md-sys-color-tertiary', dynamicColor: c.tertiary() },
            { token: '--md-sys-color-on-tertiary', dynamicColor: c.onTertiary() },
            { token: '--md-sys-color-tertiary-container', dynamicColor: c.tertiaryContainer() },
            { token: '--md-sys-color-on-tertiary-container', dynamicColor: c.onTertiaryContainer() },
            { token: '--md-sys-color-tertiary-fixed', dynamicColor: c.tertiaryFixed() },
            { token: '--md-sys-color-tertiary-fixed-dim', dynamicColor: c.tertiaryFixedDim() },
            { token: '--md-sys-color-on-tertiary-fixed', dynamicColor: c.onTertiaryFixed() },
            { token: '--md-sys-color-on-tertiary-fixed-variant', dynamicColor: c.onTertiaryFixedVariant() },
            { token: '--md-sys-color-tertiary-dim', dynamicColor: c.tertiaryDim() },
            { token: '--md-sys-color-error', dynamicColor: c.error() },
            { token: '--md-sys-color-on-error', dynamicColor: c.onError() },
            { token: '--md-sys-color-error-container', dynamicColor: c.errorContainer() },
            { token: '--md-sys-color-on-error-container', dynamicColor: c.onErrorContainer() },
            { token: '--md-sys-color-error-dim', dynamicColor: c.errorDim() },
            { token: '--md-sys-color-background', dynamicColor: c.background() },
            { token: '--md-sys-color-on-background', dynamicColor: c.onBackground() },
            { token: '--md-sys-color-surface', dynamicColor: c.surface() },
            { token: '--md-sys-color-surface-dim', dynamicColor: c.surfaceDim() },
            { token: '--md-sys-color-surface-bright', dynamicColor: c.surfaceBright() },
            { token: '--md-sys-color-surface-container-lowest', dynamicColor: c.surfaceContainerLowest() },
            { token: '--md-sys-color-surface-container-low', dynamicColor: c.surfaceContainerLow() },
            { token: '--md-sys-color-surface-container', dynamicColor: c.surfaceContainer() },
            { token: '--md-sys-color-surface-container-high', dynamicColor: c.surfaceContainerHigh() },
            { token: '--md-sys-color-surface-container-highest', dynamicColor: c.surfaceContainerHighest() },
            { token: '--md-sys-color-on-surface', dynamicColor: c.onSurface() },
            { token: '--md-sys-color-surface-variant', dynamicColor: c.surfaceVariant() },
            { token: '--md-sys-color-on-surface-variant', dynamicColor: c.onSurfaceVariant() },
            { token: '--md-sys-color-inverse-surface', dynamicColor: c.inverseSurface() },
            { token: '--md-sys-color-inverse-on-surface', dynamicColor: c.inverseOnSurface() },
            { token: '--md-sys-color-outline', dynamicColor: c.outline() },
            { token: '--md-sys-color-outline-variant', dynamicColor: c.outlineVariant() },
            { token: '--md-sys-color-shadow', dynamicColor: c.shadow() },
            { token: '--md-sys-color-scrim', dynamicColor: c.scrim() },
            { token: '--md-sys-color-surface-tint', dynamicColor: c.surfaceTint() }
        ]
    }

    /**
     * 編譯 Scheme 為完整 CSS 自定義屬性字串
     * 警告：includeDisplayP3 軌為示意近似（r/255 直映），生產廣色域請經 colorjs.io sRGB→P3 矩陣轉換
     * 參見 https://colorjs.io/docs/gamut-mapping，MCU 本身不直接提供 P3 輸出
     */
    static compile(scheme: DynamicScheme, options: ThemeCompilerOptions = {}): string {
        const selector = options.selector ?? ':root'
        const includeP3 = options.includeDisplayP3 ?? true

        const srgbLines: string[] = []
        const p3Lines: string[] = []

        for (const { token, dynamicColor } of this.getStandardRoles(scheme)) {
            if (!dynamicColor) continue
            const argb = dynamicColor.getArgb(scheme)
            const hex = hexFromArgb(argb)
            srgbLines.push(`  ${token}: ${hex};`)

            if (includeP3) {
                // 警告：示意近似，生產請用 colorjs.io 完成 sRGB linear → XYZ → P3 轉換
                const r = (redFromArgb(argb) / 255).toFixed(4)
                const g = (greenFromArgb(argb) / 255).toFixed(4)
                const b = (blueFromArgb(argb) / 255).toFixed(4)
                p3Lines.push(`    ${token}: color(display-p3 ${r} ${g} ${b});`)
            }
        }

        let css = `${selector} {\n${srgbLines.join('\n')}\n}`

        if (includeP3 && p3Lines.length > 0) {
            css += `\n\n@supports (color: color(display-p3 1 1 1)) {\n  ${selector} {\n${p3Lines.join('\n')}\n  }\n}`
        }

        return css
    }
}
