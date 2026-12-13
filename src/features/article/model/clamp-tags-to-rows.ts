export const MAX_VISIBLE_TAG_ROWS = 2;

const DEFAULT_ROW_TOLERANCE_PX = 2;

/**
 * Given the `offsetTop` values of flex-wrapped items in DOM order,
 * returns the index of the first item that lands on a row beyond `maxRows`,
 * or `-1` if all items fit within `maxRows`.
 */
export const findFirstOverflowRowIndex = (
    itemTops: readonly number[],
    maxRows: number = MAX_VISIBLE_TAG_ROWS,
    tolerancePx: number = DEFAULT_ROW_TOLERANCE_PX,
): number => {
    if (maxRows < 1) {
        throw new RangeError('maxRows must be at least 1');
    }

    let rowCount = 0;
    let lastRowTop = -Infinity;

    for (let i = 0; i < itemTops.length; i++) {
        const top = itemTops[i];
        if (top - lastRowTop > tolerancePx) {
            rowCount += 1;
            lastRowTop = top;
            if (rowCount > maxRows) {
                return i;
            }
        }
    }

    return -1;
};

/**
 * Returns the `offsetTop` of the `maxRows`-th row, or `null` if fewer than `maxRows` rows exist.
 */
export const getRowTop = (
    itemTops: readonly number[],
    targetRow: number = MAX_VISIBLE_TAG_ROWS,
    tolerancePx: number = DEFAULT_ROW_TOLERANCE_PX,
): number | null => {
    if (targetRow < 1) {
        throw new RangeError('targetRow must be at least 1');
    }

    let rowCount = 0;
    let lastRowTop = -Infinity;

    for (let i = 0; i < itemTops.length; i++) {
        const top = itemTops[i];
        if (top - lastRowTop > tolerancePx) {
            rowCount += 1;
            lastRowTop = top;
            if (rowCount === targetRow) {
                return top;
            }
        }
    }

    return null;
};
