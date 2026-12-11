import type { ArticleEntry } from '../../article/model/types'

/**
 * Builds Schema.org Article JSON-LD structured data for an article entry.
 */
export function buildArticleJsonLd(entry: ArticleEntry, fallbackImageSrc: string) {
    const {
        cover,
        hasCover,
        meta: { author, authors, description, keywords, publishedAt, title, updatedAt },
    } = entry.data

    if (hasCover && !cover.image) {
        throw new Error(`Article "${entry.data.id}" has hasCover=true but cover.image is missing`)
    }

    return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description,
        image: hasCover ? cover.image!.src : fallbackImageSrc,
        author:
            authors.length > 1
                ? authors.map((name) => ({ '@type': 'Person', name }))
                : {
                      '@type': 'Person',
                      name: authors[0] ?? author,
                  },
        publisher: {
            '@type': 'Organization',
            name: "Kai Orion's Blog",
        },
        datePublished: publishedAt.toISOString(),
        dateModified: updatedAt.toISOString(),
        keywords: keywords.join(', '),
    }
}
