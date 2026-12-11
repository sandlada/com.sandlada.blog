/**
 * Converts a camelCase, PascalCase, or whitespace-delimited string to kebab-case.
 */
export function toKebabCase(input: string): string {
    if (!input) return ''
    return input
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/[\s_.]+/g, '-')
        .toLowerCase()
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
}
