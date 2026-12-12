import {
    auditSchemeContrast,
    auditSchemeCvd,
    auditStackedContrast,
    createTheme,
    stackStateLayers,
} from 'https://esm.sh/@sandlada/okyct'

const theme = createTheme({
    sourceHex: '#3B82F6',
    variant: 'tonalSpot',
})

const lightScheme = theme.scheme('light')

const contrastFailures = auditSchemeContrast(lightScheme).filter(
    (item) => !item.wcagPassAA || !item.apcaPass
)
const cvdWarnings = auditSchemeCvd(lightScheme).filter((item) => !item.separable)

const hoveredSurface = stackStateLayers(['hovered'])({
    base: lightScheme.primary,
    stateColor: lightScheme.onPrimary,
})
const stackedReport = auditStackedContrast(lightScheme.onPrimary)(hoveredSurface)

console.log('Contrast failures:', contrastFailures.length)
console.log('CVD separability warnings:', cvdWarnings.length)
console.log('Hovered primary hex:', hoveredSurface.finalHex)
console.log('Stacked contrast report:', stackedReport)
