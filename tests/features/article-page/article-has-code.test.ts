import { describe, expect, it } from 'vitest'
import { articleHasCode } from '../../../src/features/article-page/model/article-has-code'

describe('articleHasCode', () => {
    it('returns false for undefined, empty, or plain prose content', () => {
        expect(articleHasCode(undefined)).toBe(false)
        expect(articleHasCode('')).toBe(false)
        expect(articleHasCode('   \n\t  ')).toBe(false)
        expect(articleHasCode('# Heading\n\nJust plain prose with *emphasis* and [links](https://example.com).')).toBe(false)
    })

    it('detects fenced code blocks with backticks or tildes', () => {
        expect(articleHasCode('Intro\n\n```ts\nconst x = 1\n```\n')).toBe(true)
        expect(articleHasCode('Intro\n\n  ```json\n{}\n  ```')).toBe(true)
        expect(articleHasCode('Intro\n\n~~~\nplain block\n~~~')).toBe(true)
        expect(articleHasCode('Intro\n\n~~~~sh\necho hi\n~~~~')).toBe(true)
    })

    it('detects inline code spans including multi-backtick delimiters', () => {
        expect(articleHasCode('Call `fetch()` to load data.')).toBe(true)
        expect(articleHasCode('Use `` `nested` `` backticks safely.')).toBe(true)
        expect(articleHasCode('Escaped backslash before real code: \\\\`value`')).toBe(true)
    })

    it('ignores escaped backticks and unclosed backticks', () => {
        expect(articleHasCode('This has \\`escaped\\` backticks only.')).toBe(false)
        expect(articleHasCode('An unclosed ` backtick in prose.')).toBe(false)
        expect(articleHasCode('Unclosed across paragraphs `\n\nstill not code `')).toBe(false)
    })

    it('detects HTML <code> and <pre> tags without matching unrelated tags', () => {
        expect(articleHasCode('Inline <code>const a = 1</code> element.')).toBe(true)
        expect(articleHasCode('<PRE class="sample">output</PRE>')).toBe(true)
        expect(articleHasCode('<code data-lang="js">x</code>')).toBe(true)
        expect(articleHasCode('Unrelated tags like <prefix> and <codec> are not code.')).toBe(false)
    })
})
