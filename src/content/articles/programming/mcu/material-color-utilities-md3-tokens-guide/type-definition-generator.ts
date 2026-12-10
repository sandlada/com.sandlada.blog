/**
 * 嚴格類型定義生成器（Type-Safe Token Generator）— 2025 全量
 */
export type CamelToKebabCase<S extends string> = S extends `${infer T}${infer U}`
    ? `${T extends Capitalize<T> ? '-' : ''}${Lowercase<T>}${CamelToKebabCase<U>}`
    : S

export type SystemColorRole =
    | 'primary' | 'onPrimary' | 'primaryContainer' | 'onPrimaryContainer' | 'primaryFixed' | 'primaryFixedDim' | 'onPrimaryFixed' | 'onPrimaryFixedVariant' | 'primaryDim' | 'inversePrimary'
    | 'secondary' | 'onSecondary' | 'secondaryContainer' | 'onSecondaryContainer' | 'secondaryFixed' | 'secondaryFixedDim' | 'onSecondaryFixed' | 'onSecondaryFixedVariant' | 'secondaryDim'
    | 'tertiary' | 'onTertiary' | 'tertiaryContainer' | 'onTertiaryContainer' | 'tertiaryFixed' | 'tertiaryFixedDim' | 'onTertiaryFixed' | 'onTertiaryFixedVariant' | 'tertiaryDim'
    | 'error' | 'onError' | 'errorContainer' | 'onErrorContainer' | 'errorDim'
    | 'background' | 'onBackground'
    | 'surface' | 'surfaceDim' | 'surfaceBright' | 'surfaceContainerLowest' | 'surfaceContainerLow' | 'surfaceContainer' | 'surfaceContainerHigh' | 'surfaceContainerHighest' | 'surfaceVariant' | 'onSurface' | 'onSurfaceVariant' | 'inverseSurface' | 'inverseOnSurface' | 'outline' | 'outlineVariant' | 'shadow' | 'scrim' | 'surfaceTint'

export type SystemColorCssVarName<Role extends SystemColorRole> =
    `--md-sys-color-${CamelToKebabCase<Role>}`

export type SystemColorCssTokenMap = {
    [Role in SystemColorRole as SystemColorCssVarName<Role>]: string
}

export class TypeDefinitionGenerator {
    static generateDeclaration(): string {
        return `// Auto-generated MD3 Token Types — 2025 specVersion
export type SystemColorRole =
    | 'primary' | 'onPrimary' | 'primaryContainer' | 'onPrimaryContainer' | 'primaryFixed' | 'primaryFixedDim' | 'onPrimaryFixed' | 'onPrimaryFixedVariant' | 'primaryDim' | 'inversePrimary'
    | 'secondary' | 'onSecondary' | 'secondaryContainer' | 'onSecondaryContainer' | 'secondaryFixed' | 'secondaryFixedDim' | 'onSecondaryFixed' | 'onSecondaryFixedVariant' | 'secondaryDim'
    | 'tertiary' | 'onTertiary' | 'tertiaryContainer' | 'onTertiaryContainer' | 'tertiaryFixed' | 'tertiaryFixedDim' | 'onTertiaryFixed' | 'onTertiaryFixedVariant' | 'tertiaryDim'
    | 'error' | 'onError' | 'errorContainer' | 'onErrorContainer' | 'errorDim'
    | 'background' | 'onBackground'
    | 'surface' | 'surfaceDim' | 'surfaceBright' | 'surfaceContainerLowest' | 'surfaceContainerLow' | 'surfaceContainer' | 'surfaceContainerHigh' | 'surfaceContainerHighest' | 'surfaceVariant' | 'onSurface' | 'onSurfaceVariant' | 'inverseSurface' | 'inverseOnSurface' | 'outline' | 'outlineVariant' | 'shadow' | 'scrim' | 'surfaceTint'

export type CamelToKebabCase<S extends string> = S extends \`\${infer T}\${infer U}\`
    ? \`\${T extends Capitalize<T> ? '-' : ''}\${Lowercase<T>}\${CamelToKebabCase<U>}\`
    : S

export type SystemColorCssVarName<Role extends SystemColorRole> =
    \`--md-sys-color-\${CamelToKebabCase<Role>}\`

export type MaterialThemeTokens = Record<SystemColorCssVarName<SystemColorRole>, string>
`
    }
}
