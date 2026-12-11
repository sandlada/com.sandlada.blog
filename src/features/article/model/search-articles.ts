import type { ArticleEntry } from './types'

/**
 * Filters articles by matching a query substring against title, description, keywords, author, body, or publish date.
 */
export function searchArticles(articles: readonly ArticleEntry[], query: string): ArticleEntry[] {
    if (!query) {
        return [...articles]
    }

    return articles.filter((article) => {
        const { meta } = article.data
        const publishedAtText =
            meta.publishedAt instanceof Date ? meta.publishedAt.toISOString() : String(meta.publishedAt)
        const bodyText = article.body ?? ''

        return (
            meta.title.includes(query) ||
            meta.description.includes(query) ||
            meta.keywords.join('').includes(query) ||
            meta.author.includes(query) ||
            bodyText.includes(query) ||
            publishedAtText.includes(query)
        )
    })
}
