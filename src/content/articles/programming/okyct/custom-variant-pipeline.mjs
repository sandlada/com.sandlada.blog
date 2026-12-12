import {
    createTheme,
    extendVariant,
    getBuiltInVariant,
    renameCase,
    toCssRuleBlock,
    toTokenDictionary,
    withPrefix,
} from 'https://esm.sh/@sandlada/okyct'

const brandVariant = extendVariant(getBuiltInVariant('tonalSpot'), {
    id: 'brand-compact',
    name: 'Brand Compact',
    roles: {
        secondary: {
            hue: { mode: 'offset', degrees: 30 },
            chroma: { mode: 'scale', factor: 0.55, min: 0.05 },
        },
    },
})

const theme = createTheme({
    sourceHex: '#2563EB',
    variant: brandVariant,
})

const rawTokens = toTokenDictionary(theme.scheme('light'))
const prefixedTokens = withPrefix('brand')(renameCase('kebab')(rawTokens))
const cssBlock = toCssRuleBlock(':root[data-theme="brand"]')(prefixedTokens)

console.log(cssBlock)
