import {
    DynamicScheme,
    DynamicColor,
    Hct,
    hexFromArgb
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'
// @ts-ignore
import { ContrastCurve } from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 聲明式 DynamicColor DAG 節點求值器 — 2025 實例版（scheme.colors）
 */
export class DynamicColorDagEvaluator {
    static evaluateNode(colorNode: DynamicColor, scheme: DynamicScheme): number {
        return colorNode.getArgb(scheme)
    }

    static evaluateHct(colorNode: DynamicColor, scheme: DynamicScheme): Hct {
        return colorNode.getHct(scheme)
    }

    static createPrimaryNode(): DynamicColor {
        return DynamicColor.fromPalette({
            name: 'primary',
            palette: (s) => s.primaryPalette,
            tone: (s) => s.isDark ? 80 : 40,
            isBackground: false,
            background: (s) => (s as unknown as { colors: { surface(): DynamicColor } }).colors.surface(),
            contrastCurve: () => new ContrastCurve(3, 4.5, 7, 11)
        })
    }

    static evaluateSchemeSurfaceRoles(scheme: DynamicScheme): Record<string, string> {
        const c = (scheme as unknown as { colors: {
            surface(): DynamicColor; surfaceDim(): DynamicColor; surfaceBright(): DynamicColor; surfaceContainerLowest(): DynamicColor; surfaceContainerLow(): DynamicColor; surfaceContainer(): DynamicColor; surfaceContainerHigh(): DynamicColor; surfaceContainerHighest(): DynamicColor; onSurface(): DynamicColor; onSurfaceVariant(): DynamicColor; outline(): DynamicColor; outlineVariant(): DynamicColor; primary(): DynamicColor; onPrimary(): DynamicColor; primaryContainer(): DynamicColor; onPrimaryContainer(): DynamicColor; secondary(): DynamicColor; onSecondary(): DynamicColor; tertiary(): DynamicColor; onTertiary(): DynamicColor; error(): DynamicColor; onError(): DynamicColor
        } }).colors
        const roles: Record<string, DynamicColor> = {
            surface: c.surface(),
            surfaceDim: c.surfaceDim(),
            surfaceBright: c.surfaceBright(),
            surfaceContainerLowest: c.surfaceContainerLowest(),
            surfaceContainerLow: c.surfaceContainerLow(),
            surfaceContainer: c.surfaceContainer(),
            surfaceContainerHigh: c.surfaceContainerHigh(),
            surfaceContainerHighest: c.surfaceContainerHighest(),
            onSurface: c.onSurface(),
            onSurfaceVariant: c.onSurfaceVariant(),
            outline: c.outline(),
            outlineVariant: c.outlineVariant(),
            primary: c.primary(),
            onPrimary: c.onPrimary(),
            primaryContainer: c.primaryContainer(),
            onPrimaryContainer: c.onPrimaryContainer(),
            secondary: c.secondary(),
            onSecondary: c.onSecondary(),
            tertiary: c.tertiary(),
            onTertiary: c.onTertiary(),
            error: c.error(),
            onError: c.onError()
        }

        const result: Record<string, string> = {}
        for (const [name, colorNode] of Object.entries(roles)) {
            result[name] = hexFromArgb(colorNode.getArgb(scheme))
        }
        return result
    }
}
