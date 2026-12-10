// nested-bad.js
// 4.1 三層巢狀展開地獄：改一個欄位要穿四層
import { step, snapshot } from './assert.js'

const state = {
    form: {
        sections: {
            main: { title: 'untitled', dirty: false }
        }
    }
}

const next = {
    ...state,
    form: {
        ...state.form,
        sections: {
            ...state.form.sections,
            main: {
                ...state.form.sections.main,
                title: 'renamed'
            }
        }
    }
}

snapshot('spread layers touched', 4)
step('value updated', next.form.sections.main.title === 'renamed')
step('unrelated leaf keeps reference', next.form.sections.main !== state.form.sections.main)
step('every ancestor replaced', next !== state && next.form !== state.form && next.form.sections !== state.form.sections)
