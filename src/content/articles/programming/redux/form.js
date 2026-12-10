// form.js
// 7.1 多步驟欄位依賴切分 / 7.2 校驗外置：company 型別缺 taxId 即報錯，補值即消除
import { configureStore, createSlice } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const formSlice = createSlice({
    name: 'form',
    initialState: {
        values: { type: 'personal', taxId: '' },
        errors: {},
        meta: { step: 0, dirty: false }
    },
    reducers: {
        valueChanged(state, action) {
            const { field, value } = action.payload
            state.values[field] = value
            state.meta.dirty = true
        },
        validated(state, action) {
            state.errors = action.payload
        },
        stepChanged(state, action) {
            state.meta.step = action.payload
        }
    }
})

function validate(values) {
    const errors = {}
    if (values.type === 'company' && values.taxId === '') {
        errors.taxId = 'company requires taxId'
    }
    return errors
}

const store = configureStore({
    reducer: { form: formSlice.reducer }
})

const before = store.getState().form
store.dispatch(formSlice.actions.valueChanged({ field: 'type', value: 'company' }))
const mid = store.getState().form
store.dispatch(formSlice.actions.validated(validate(mid.values)))
const invalid = store.getState().form
snapshot('errors when company lacks taxId', invalid.errors)
step('dependency error appears', invalid.errors.taxId === 'company requires taxId')
step('input dirties meta only', mid.meta.dirty === true && Object.keys(mid.errors).length === 0)

store.dispatch(formSlice.actions.valueChanged({ field: 'taxId', value: 'A123456789' }))
const fixed = store.getState().form
store.dispatch(formSlice.actions.validated(validate(fixed.values)))
const valid = store.getState().form
step('error clears after fix', Object.keys(valid.errors).length === 0)
step('values branch holds both fields', valid.values.type === 'company' && valid.values.taxId === 'A123456789')
step('initial snapshot untouched', before.values.type === 'personal')
