export const MAX_VISIBLE_CARD_TAGS = 5

export interface PartitionedArticleTags {
    readonly visibleTags: readonly string[]
    readonly hasOverflow: boolean
    readonly allTags: readonly string[]
}

/**
 * Limits card tags to at most `maxVisible` slots. When the tag count exceeds
 * `maxVisible`, the first `maxVisible - 1` tags remain visible so the final
 * slot can render an overflow `+` trigger.
 */
export const partitionArticleTags = (
    tags: readonly string[],
    maxVisible: number = MAX_VISIBLE_CARD_TAGS,
): PartitionedArticleTags => {
    if (maxVisible < 1) {
        throw new RangeError('maxVisible must be at least 1')
    }

    if (tags.length <= maxVisible) {
        return {
            visibleTags: tags,
            hasOverflow: false,
            allTags: tags,
        }
    }

    return {
        visibleTags: tags.slice(0, maxVisible - 1),
        hasOverflow: true,
        allTags: tags,
    }
}
