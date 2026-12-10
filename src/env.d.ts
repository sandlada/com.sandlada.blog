/// <reference path="../.astro/types.d.ts" />

declare module 'https://esm.sh/@material/material-color-utilities@0.4.0' {
    export * from '@material/material-color-utilities'
}

declare module 'https://*' {
    const content: any
    export default content
    export * from 'https://*'
}
