/**
 * Asserts that a value is neither null nor undefined, failing fast at system boundaries.
 */
export function assertPresent<T>(value: T | null | undefined, message: string): T {
    if (value === null || value === undefined) {
        throw new Error(message)
    }
    return value
}
