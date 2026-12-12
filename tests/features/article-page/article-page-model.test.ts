import { describe, expect, it } from 'vitest'
import type { ArticleEntry } from '../../../src/features/article/model/types'
import { mapArticleLanguage } from '../../../src/features/article-page/model/map-article-language'
import { mapOgLocale } from '../../../src/features/article-page/model/map-og-locale'
import { buildArticleJsonLd } from '../../../src/features/article-page/model/build-article-json-ld'

describe('mapArticleLanguage', () => {
    it('maps known BCP-47 tags and passes through unknown tags', () => {
        expect(mapArticleLanguage('zh-Hans')).toBe('simplified-chinese')
        expect(mapArticleLanguage('zh-Hant')).toBe('traditional-chinese')
        expect(mapArticleLanguage('en')).toBe('english')
        expect(mapArticleLanguage('ja')).toBe('ja')
    })
})

describe('mapOgLocale', () => {
    it('maps language tags to OpenGraph locale strings', () => {
        expect(mapOgLocale('zh-TW')).toBe('zh_TW')
        expect(mapOgLocale('zh-Hant')).toBe('zh_TW')
        expect(mapOgLocale('zh-CN')).toBe('zh_CN')
        expect(mapOgLocale('en')).toBe('en_US')
        expect(mapOgLocale('en-GB')).toBe('en_GB')
        expect(mapOgLocale('fr-FR')).toBe('fr_FR')
    })
})

describe('buildArticleJsonLd', () => {
    it('builds Article JSON-LD with fallback image and single author', () => {
        const entry = {
            data: {
                id: 'abc',
                hasCover: false,
                cover: { image: null, alt: null },
                meta: {
                    title: 'Test Title',
                    description: 'Test Description',
                    authors: ['Kai Orion'],
                    keywords: ['Astro', 'Vitest'],
                    publishedAt: new Date('2026-05-01T00:00:00.000Z'),
                    updatedAt: new Date('2026-05-02T00:00:00.000Z'),
                },
            },
        } as unknown as ArticleEntry

        const jsonLd = buildArticleJsonLd(entry, '/fallback.png')

        expect(jsonLd.headline).toBe('Test Title')
        expect(jsonLd.image).toBe('/fallback.png')
        expect(jsonLd.author).toEqual({ '@type': 'Person', name: 'Kai Orion' })
        expect(jsonLd.keywords).toBe('Astro, Vitest')
    })

    it('builds Article JSON-LD with multiple authors', () => {
        const entry = {
            data: {
                id: 'multi',
                hasCover: false,
                cover: { image: null, alt: null },
                meta: {
                    title: 'Multi Author Title',
                    description: 'Test Description',
                    authors: ['Kai Orion', 'Alice'],
                    keywords: ['Astro'],
                    publishedAt: new Date('2026-05-01T00:00:00.000Z'),
                    updatedAt: new Date('2026-05-02T00:00:00.000Z'),
                },
            },
        } as unknown as ArticleEntry

        const jsonLd = buildArticleJsonLd(entry, '/fallback.png')

        expect(jsonLd.author).toEqual([
            { '@type': 'Person', name: 'Kai Orion' },
            { '@type': 'Person', name: 'Alice' },
        ])
    })

    it('fails fast if hasCover is true without cover.image', () => {
        const entry = {
            data: {
                id: 'broken',
                hasCover: true,
                cover: { image: null, alt: null },
                meta: {
                    title: 'Broken',
                    description: 'Missing cover',
                    authors: ['Kai Orion'],
                    keywords: [],
                    publishedAt: new Date('2026-05-01T00:00:00.000Z'),
                    updatedAt: new Date('2026-05-01T00:00:00.000Z'),
                },
            },
        } as unknown as ArticleEntry

        expect(() => buildArticleJsonLd(entry, '/fallback.png')).toThrow()
    })
})
