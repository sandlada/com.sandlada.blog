import { describe, expect, it } from 'vitest'
import {
    MAX_VISIBLE_CARD_TAGS,
    partitionArticleTags,
} from '../../../src/features/article/model/partition-article-tags'

describe('partitionArticleTags', () => {
    it('keeps all tags visible when count is at or below the limit', () => {
        const fiveTags = ['a', 'b', 'c', 'd', 'e']

        expect(MAX_VISIBLE_CARD_TAGS).toBe(5)
        expect(partitionArticleTags([])).toEqual({
            visibleTags: [],
            hasOverflow: false,
            allTags: [],
        })
        expect(partitionArticleTags(fiveTags)).toEqual({
            visibleTags: fiveTags,
            hasOverflow: false,
            allTags: fiveTags,
        })
    })

    it('truncates to four visible tags and marks overflow when count exceeds five', () => {
        const sixTags = ['t1', 't2', 't3', 't4', 't5', 't6']

        expect(partitionArticleTags(sixTags)).toEqual({
            visibleTags: ['t1', 't2', 't3', 't4'],
            hasOverflow: true,
            allTags: sixTags,
        })
    })

    it('fails fast when maxVisible is less than 1', () => {
        expect(() => partitionArticleTags(['a'], 0)).toThrow(RangeError)
    })
})
