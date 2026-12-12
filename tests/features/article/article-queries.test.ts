import { describe, expect, it } from 'vitest'
import type { ArticleEntry } from '../../../src/features/article/model/types'
import { sortByPublishTime } from '../../../src/features/article/model/sort-by-publish-time'
import { filterVisibleArticles } from '../../../src/features/article/model/filter-visible-articles'
import { filterFeaturedArticles } from '../../../src/features/article/model/filter-featured-articles'
import { getLatestArticles } from '../../../src/features/article/model/get-latest-articles'
import { findRelatedArticles } from '../../../src/features/article/model/find-related-articles'
import { resolveReferences } from '../../../src/features/article/model/resolve-references'
import { searchArticles } from '../../../src/features/article/model/search-articles'

function makeArticle(overrides: {
    id: string
    title?: string
    description?: string
    authors?: string[]
    keywords?: string[]
    publishedAt?: string
    isVisible?: boolean
    isFeatured?: boolean
    related?: string[]
    body?: string
}): ArticleEntry {
    const published = new Date(overrides.publishedAt ?? '2026-01-01T00:00:00Z')
    return {
        id: overrides.id,
        collection: 'articles',
        body: overrides.body ?? 'Default body content',
        data: {
            id: overrides.id,
            category: ['programming'],
            order: 1,
            related: overrides.related ?? [],
            references: [],
            hasOverview: false,
            overview: null,
            status: {
                isDraft: false,
                isVisible: overrides.isVisible ?? true,
                isFeatured: overrides.isFeatured ?? false,
            },
            meta: {
                title: overrides.title ?? `Title ${overrides.id}`,
                description: overrides.description ?? `Desc ${overrides.id}`,
                authors: overrides.authors ?? ['Kai Orion'],
                keywords: overrides.keywords ?? ['Astro'],
                createdAt: published,
                publishedAt: published,
                updatedAt: published,
                language: 'zh-TW',
            },
            hasCover: false,
            cover: {
                image: null,
                alt: null,
            },
        },
    } as unknown as ArticleEntry
}

describe('sortByPublishTime', () => {
    it('sorts descending by publishedAt without mutating the input array', () => {
        const older = makeArticle({ id: 'old', publishedAt: '2026-01-01' })
        const newer = makeArticle({ id: 'new', publishedAt: '2026-06-01' })
        const input = [older, newer]

        const result = sortByPublishTime(input)

        expect(result.map((a) => a.data.id)).toEqual(['new', 'old'])
        expect(input.map((a) => a.data.id)).toEqual(['old', 'new'])
    })
})

describe('filterVisibleArticles & filterFeaturedArticles', () => {
    it('filters by visibility and featured flags', () => {
        const a1 = makeArticle({ id: 'a1', isVisible: true, isFeatured: true })
        const a2 = makeArticle({ id: 'a2', isVisible: false, isFeatured: true })
        const a3 = makeArticle({ id: 'a3', isVisible: true, isFeatured: false })

        expect(filterVisibleArticles([a1, a2, a3]).map((a) => a.data.id)).toEqual(['a1', 'a3'])
        expect(filterFeaturedArticles([a1, a2, a3]).map((a) => a.data.id)).toEqual(['a1', 'a2'])
    })
})

describe('getLatestArticles', () => {
    it('returns top N latest articles', () => {
        const a1 = makeArticle({ id: 'a1', publishedAt: '2026-01-01' })
        const a2 = makeArticle({ id: 'a2', publishedAt: '2026-03-01' })
        const a3 = makeArticle({ id: 'a3', publishedAt: '2026-02-01' })

        expect(getLatestArticles([a1, a2, a3], 2).map((a) => a.data.id)).toEqual(['a2', 'a3'])
    })

    it('fails fast on negative or non-integer count', () => {
        expect(() => getLatestArticles([], -1)).toThrow(RangeError)
        expect(() => getLatestArticles([], 1.5)).toThrow(RangeError)
    })
})

describe('findRelatedArticles', () => {
    it('resolves existing related articles and skips missing IDs', () => {
        const a1 = makeArticle({ id: 'a1', related: ['a2', 'missing'] })
        const a2 = makeArticle({ id: 'a2' })

        expect(findRelatedArticles([a1, a2], 'a1').map((a) => a.data.id)).toEqual(['a2'])
        expect(findRelatedArticles([a1, a2], 'unknown')).toEqual([])
    })

    it('fails fast on empty articleId', () => {
        expect(() => findRelatedArticles([], '')).toThrow()
    })
})

describe('resolveReferences', () => {
    it('resolves internal, unresolved-internal, and external references', () => {
        const a1 = makeArticle({ id: 'a1' })
        const result = resolveReferences([a1], [
            { id: 'a1' },
            { id: 'deleted-id' },
            { url: 'https://astro.build/' },
        ])

        expect(result).toEqual([
            { kind: 'internal', id: 'a1', article: a1 },
            { kind: 'unresolved-internal', id: 'deleted-id' },
            { kind: 'external', url: 'https://astro.build/' },
        ])
    })

    it('fails fast when a reference has neither id nor url', () => {
        expect(() => resolveReferences([], [{}])).toThrow()
    })
})

describe('searchArticles', () => {
    it('matches across title, description, keywords, author, body, and publish date', () => {
        const a1 = makeArticle({
            id: 'a1',
            title: 'Functional Programming in TypeScript',
            keywords: ['FP', 'TypeScript'],
            body: 'Immutable pipelines and pure functions.',
        })
        const a2 = makeArticle({
            id: 'a2',
            title: 'Material Design 3 Tokens',
            keywords: ['MD3'],
            body: 'Color palettes.',
        })

        expect(searchArticles([a1, a2], '')).toHaveLength(2)
        expect(searchArticles([a1, a2], 'TypeScript').map((a) => a.data.id)).toEqual(['a1'])
        expect(searchArticles([a1, a2], 'palettes').map((a) => a.data.id)).toEqual(['a2'])
    })

    it('matches queries case-insensitively across fields', () => {
        const a1 = makeArticle({
            id: 'a1',
            title: 'Functional Programming in TypeScript',
            description: 'Pure Pipelines',
            authors: ['Kai-Orion', 'Co-Author'],
            keywords: ['FP', 'TypeScript'],
            body: 'Immutable pipelines and pure functions.',
        })
        const a2 = makeArticle({
            id: 'a2',
            title: 'Material Design 3 Tokens',
            authors: ['other-author'],
            keywords: ['MD3'],
            body: 'Color palettes.',
        })

        expect(searchArticles([a1, a2], 'typescript').map((a) => a.data.id)).toEqual(['a1'])
        expect(searchArticles([a1, a2], 'PALETTES').map((a) => a.data.id)).toEqual(['a2'])
        expect(searchArticles([a1, a2], 'md3').map((a) => a.data.id)).toEqual(['a2'])
        expect(searchArticles([a1, a2], 'KAI-ORION').map((a) => a.data.id)).toEqual(['a1'])
        expect(searchArticles([a1, a2], 'co-author').map((a) => a.data.id)).toEqual(['a1'])
    })
})
