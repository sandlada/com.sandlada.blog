import {
    hexToOkyct,
    okyctToDisplayP3Css,
    okyctToHex,
    okyctToOklchCss,
    solveTonesForApca,
    solveTonesForContrast,
} from 'https://esm.sh/@sandlada/okyct'

const brand = hexToOkyct('#3B82F6')

const p3Css = okyctToDisplayP3Css(brand)
const oklchCss = okyctToOklchCss(brand)

const wcagSolution = solveTonesForContrast(brand, 4.5)
const apcaSolution = solveTonesForApca(brand, 60)

const accessibleLightText = okyctToHex({
    ...brand,
    t: wcagSolution.lightForegroundTone ?? 100,
})

console.log('OKYCT:', brand)
console.log('Display P3:', p3Css)
console.log('OKLCH:', oklchCss)
console.log('WCAG 4.5:1 tones:', wcagSolution)
console.log('APCA Lc 60 tones:', apcaSolution)
console.log('Accessible light foreground:', accessibleLightText)
