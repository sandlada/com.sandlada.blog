import { createTheme } from 'https://esm.sh/@sandlada/okyct'

const theme = createTheme({
    sourceHex: '#3B82F6',
    variant: 'vibrant',
    contrastLevel: 0,
})

const darkScheme = theme.scheme('dark')
const cssVariables = theme.export('css')
const tailwindV4 = theme.export('tailwind-v4')

console.log('primary (dark):', darkScheme.primary)
console.log('onPrimary (dark):', darkScheme.onPrimary)
console.log('CSS preview:\n', cssVariables.slice(0, 240))
console.log('Tailwind v4 preview:\n', tailwindV4.slice(0, 240))
