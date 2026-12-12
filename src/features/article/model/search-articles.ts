import type { ArticleEntry } from './types'

/**
 * Filters articles by matching a case-insensitive query substring against title, description, keywords, authors, body, or publish date.
 */
export function searchArticles(articles: readonly ArticleEntry[], query: string): ArticleEntry[] {
    if (!query) {
        return [...articles]
    }

    const normalizedQuery = query.toLowerCase()

    return articles.filter((article) => {
        const { meta } = article.data
        const publishedAtText =
            meta.publishedAt instanceof Date ? meta.publishedAt.toISOString() : String(meta.publishedAt)
        const bodyText = article.body ?? ''

        return (
            meta.title.toLowerCase().includes(normalizedQuery) ||
            meta.description.toLowerCase().includes(normalizedQuery) ||
            meta.keywords.join('').toLowerCase().includes(normalizedQuery) ||
            meta.authors.some((author) => author.toLowerCase().includes(normalizedQuery)) ||
            bodyText.toLowerCase().includes(normalizedQuery) ||
            publishedAtText.toLowerCase().includes(normalizedQuery)
        )
    })
}
