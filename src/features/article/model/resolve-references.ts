import type { ArticleEntry, ArticleReferenceInput, ResolvedReference } from './types'

/**
 * Resolves raw article references into a discriminated union of internal, unresolved-internal, or external targets.
 */
export function resolveReferences(
    allArticles: readonly ArticleEntry[],
    references: readonly ArticleReferenceInput[],
): ResolvedReference[] {
    if (references.length === 0) {
        return []
    }

    const byId = new Map(allArticles.map((article) => [article.data.id, article]))

    return references.map((ref): ResolvedReference => {
        if (ref.id) {
            const matched = byId.get(ref.id)
            return matched
                ? { kind: 'internal', id: ref.id, article: matched }
                : { kind: 'unresolved-internal', id: ref.id }
        }
        if (ref.url) {
            return { kind: 'external', url: ref.url }
        }
        throw new Error('Invalid reference: expected either id or url to be present')
    })
}
