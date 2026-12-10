import {
    DynamicScheme,
    hexFromArgb
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

export interface DtcgColorToken {
    $value: string
    $type: 'color'
    $description?: string
}

export interface DtcgTokenGroup {
    [key: string]: DtcgColorToken | DtcgTokenGroup
}

/**
 * W3C DTCG 規範 Design Tokens 導出器 — 2025 全量（scheme.colors）
 */
export class DtcgTokenExporter {
    static exportDtcg(scheme: DynamicScheme): { md: DtcgTokenGroup } {
        const tonalTones = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99, 100]
        const refPrimary: DtcgTokenGroup = {}

        for (const t of tonalTones) {
            refPrimary[`${t}`] = {
                $value: hexFromArgb(scheme.primaryPalette.tone(t)),
                $type: 'color',
                $description: `Primary Tonal Palette tone ${t}`
            }
        }

        const c = (scheme as unknown as { colors: {
            primary(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onPrimary(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; primaryContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onPrimaryContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; primaryFixed(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; primaryDim(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor
            secondary(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onSecondary(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; secondaryContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onSecondaryContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; tertiary(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onTertiary(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; tertiaryContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onTertiaryContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor
            surface(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; surfaceDim(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; surfaceContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onSurface(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onSurfaceVariant(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; outline(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; error(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onError(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; errorContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onErrorContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor
        } }).colors
        const sysColor: DtcgTokenGroup = {
            primary: { $value: hexFromArgb(c.primary().getArgb(scheme)), $type: 'color', $description: '系統主色' },
            onPrimary: { $value: hexFromArgb(c.onPrimary().getArgb(scheme)), $type: 'color', $description: '主色前景' },
            primaryContainer: { $value: hexFromArgb(c.primaryContainer().getArgb(scheme)), $type: 'color', $description: '主色容器' },
            onPrimaryContainer: { $value: hexFromArgb(c.onPrimaryContainer().getArgb(scheme)), $type: 'color', $description: '主色容器前景' },
            primaryFixed: { $value: hexFromArgb(c.primaryFixed().getArgb(scheme)), $type: 'color', $description: '固定主色' },
            primaryDim: { $value: hexFromArgb((c.primaryDim()?.getArgb(scheme) ?? c.primary().getArgb(scheme))), $type: 'color', $description: '主色 Dim (2025)' },
            secondary: { $value: hexFromArgb(c.secondary().getArgb(scheme)), $type: 'color', $description: '次色' },
            onSecondary: { $value: hexFromArgb(c.onSecondary().getArgb(scheme)), $type: 'color', $description: '次色前景' },
            secondaryContainer: { $value: hexFromArgb(c.secondaryContainer().getArgb(scheme)), $type: 'color', $description: '次色容器' },
            onSecondaryContainer: { $value: hexFromArgb(c.onSecondaryContainer().getArgb(scheme)), $type: 'color', $description: '次色容器前景' },
            tertiary: { $value: hexFromArgb(c.tertiary().getArgb(scheme)), $type: 'color', $description: '第三色' },
            onTertiary: { $value: hexFromArgb(c.onTertiary().getArgb(scheme)), $type: 'color', $description: '第三色前景' },
            tertiaryContainer: { $value: hexFromArgb(c.tertiaryContainer().getArgb(scheme)), $type: 'color', $description: '第三色容器' },
            onTertiaryContainer: { $value: hexFromArgb(c.onTertiaryContainer().getArgb(scheme)), $type: 'color', $description: '第三色容器前景' },
            surface: { $value: hexFromArgb(c.surface().getArgb(scheme)), $type: 'color', $description: '基礎背景色' },
            surfaceDim: { $value: hexFromArgb(c.surfaceDim().getArgb(scheme)), $type: 'color', $description: '暗表面' },
            surfaceContainer: { $value: hexFromArgb(c.surfaceContainer().getArgb(scheme)), $type: 'color', $description: '默認層級容器' },
            onSurface: { $value: hexFromArgb(c.onSurface().getArgb(scheme)), $type: 'color', $description: '表面文本顏色' },
            onSurfaceVariant: { $value: hexFromArgb(c.onSurfaceVariant().getArgb(scheme)), $type: 'color', $description: '表面變體文本' },
            outline: { $value: hexFromArgb(c.outline().getArgb(scheme)), $type: 'color', $description: '輪廓' },
            error: { $value: hexFromArgb(c.error().getArgb(scheme)), $type: 'color', $description: '錯誤' },
            onError: { $value: hexFromArgb(c.onError().getArgb(scheme)), $type: 'color', $description: '錯誤前景' },
            errorContainer: { $value: hexFromArgb(c.errorContainer().getArgb(scheme)), $type: 'color', $description: '錯誤容器' },
            onErrorContainer: { $value: hexFromArgb(c.onErrorContainer().getArgb(scheme)), $type: 'color', $description: '錯誤容器前景' }
        }

        return {
            md: {
                ref: { palette: { primary: refPrimary } },
                sys: { color: sysColor }
            }
        }
    }
}
