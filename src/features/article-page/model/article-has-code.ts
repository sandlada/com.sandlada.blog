const FENCED_CODE_PATTERN = /^[ \t]*(?:`{3,}|~{3,})/m
const HTML_CODE_TAG_PATTERN = /<(?:code|pre)(?:\s[^>]*)?\/?>/i

function hasInlineCodeSpan(body: string): boolean {
    const length = body.length
    let i = 0

    while (i < length) {
        const ch = body[i]
        if (ch === '\\') {
            i += 2
            continue
        }

        if (ch !== '`') {
            i += 1
            continue
        }

        let openLen = 1
        while (i + openLen < length && body[i + openLen] === '`') {
            openLen += 1
        }

        let j = i + openLen
        while (j < length) {
            if (body[j] === '\n' && body[j + 1] === '\n') {
                break
            }

            if (body[j] !== '`') {
                j += 1
                continue
            }

            let closeLen = 1
            while (j + closeLen < length && body[j + closeLen] === '`') {
                closeLen += 1
            }

            if (closeLen === openLen && j > i + openLen) {
                return true
            }

            j += closeLen
        }

        i += openLen
    }

    return false
}

/**
 * Determines whether raw Markdown/MDX article body content contains code blocks,
 * inline code spans, or HTML `<code>`/`<pre>` elements.
 */
export function articleHasCode(body: string | undefined): boolean {
    if (!body || body.trim().length === 0) {
        return false
    }

    if (FENCED_CODE_PATTERN.test(body)) {
        return true
    }

    if (HTML_CODE_TAG_PATTERN.test(body)) {
        return true
    }

    return hasInlineCodeSpan(body)
}
