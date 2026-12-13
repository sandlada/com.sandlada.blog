import { describe, expect, it } from 'vitest';
import {
    MAX_VISIBLE_TAG_ROWS,
    findFirstOverflowRowIndex,
    getRowTop,
} from '../../../src/features/article/model/clamp-tags-to-rows';

describe('clamp-tags-to-rows', () => {
    it('returns -1 when all tags fit within 2 rows', () => {
        expect(MAX_VISIBLE_TAG_ROWS).toBe(2);
        expect(findFirstOverflowRowIndex([])).toBe(-1);
        expect(findFirstOverflowRowIndex([0, 0, 0])).toBe(-1);
        expect(findFirstOverflowRowIndex([0, 0, 28, 28])).toBe(-1);
    });

    it('returns the first index that overflows onto row 3', () => {
        expect(findFirstOverflowRowIndex([0, 0, 28, 28, 56, 56])).toBe(4);
    });

    it('treats sub-pixel jitter within tolerance as the same row', () => {
        expect(findFirstOverflowRowIndex([0, 1, 28, 29, 56])).toBe(4);
    });

    it('resolves the offsetTop of the target row', () => {
        expect(getRowTop([0, 0, 28, 28, 56], 2)).toBe(28);
        expect(getRowTop([0, 0], 2)).toBeNull();
    });

    it('fails fast when maxRows or targetRow is less than 1', () => {
        expect(() => findFirstOverflowRowIndex([0], 0)).toThrow(RangeError);
        expect(() => getRowTop([0], 0)).toThrow(RangeError);
    });
});
