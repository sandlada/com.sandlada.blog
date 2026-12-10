import {
    DynamicScheme,
    hexFromArgb
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 局部主題作用域 CSS 選擇器構建器 — 2025 實例版（全量 8 示例，生產請用 CssThemeCompiler 全量）
 */
export class ScopedThemeBuilder {
    static buildScopeCss(
        scheme: DynamicScheme,
        scopeSelector: string,
        customPrefix: string = '--md-sys-color'
    ): string {
        const c = (scheme as unknown as { colors: {
            primary(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onPrimary(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; primaryContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onPrimaryContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; surface(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; surfaceContainer(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; onSurface(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor; outline(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor
        } }).colors
        const tokens: Record<string, string> = {
            [`${customPrefix}-primary`]: hexFromArgb(c.primary().getArgb(scheme)),
            [`${customPrefix}-on-primary`]: hexFromArgb(c.onPrimary().getArgb(scheme)),
            [`${customPrefix}-primary-container`]: hexFromArgb(c.primaryContainer().getArgb(scheme)),
            [`${customPrefix}-on-primary-container`]: hexFromArgb(c.onPrimaryContainer().getArgb(scheme)),
            [`${customPrefix}-surface`]: hexFromArgb(c.surface().getArgb(scheme)),
            [`${customPrefix}-surface-container`]: hexFromArgb(c.surfaceContainer().getArgb(scheme)),
            [`${customPrefix}-on-surface`]: hexFromArgb(c.onSurface().getArgb(scheme)),
            [`${customPrefix}-outline`]: hexFromArgb(c.outline().getArgb(scheme))
        }

        const decls = Object.entries(tokens)
            .map(([prop, val]) => `  ${prop}: ${val};`)
            .join('\n')

        return `${scopeSelector} {\n${decls}\n}`
    }


}
