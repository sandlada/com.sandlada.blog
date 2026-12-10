// sharing.js
// 9.4 結構共享基準：2000 條改一條，其餘 1999 引用不變＋耗時毫秒數
import { configureStore, createSlice, createEntityAdapter } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const SCALE = 2000
const rowsAdapter = createEntityAdapter({ selectId: (row) => row.id })

const rowsSlice = createSlice({
    name: 'rows',
    initialState: rowsAdapter.getInitialState(),
    reducers: {
        loaded: rowsAdapter.setAll,
        renamed: rowsAdapter.updateOne
    }
})

const metaSlice = createSlice({
    name: 'meta',
    initialState: { version: 1 },
    reducers: {}
})

const store = configureStore({
    reducer: {
        rows: rowsSlice.reducer,
        meta: metaSlice.reducer
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false, immutableCheck: false })
})

store.dispatch(rowsSlice.actions.loaded(
    Array.from({ length: SCALE }, (_, i) => ({ id: `r${i}`, text: `row ${i}` }))
))

const before = store.getState().rows.entities
const start = performance.now()
store.dispatch(rowsSlice.actions.renamed({ id: 'r1000', changes: { text: 'renamed' } }))
const elapsed = performance.now() - start
const after = store.getState().rows.entities

let stable = 0
for (let i = 0; i < SCALE; i++) {
    if (i !== 1000 && before[`r${i}`] === after[`r${i}`]) {
        stable = stable + 1
    }
}
snapshot('stable refs', `${stable}/${SCALE - 1}`)
snapshot('update ms', Math.round(elapsed * 100) / 100)
snapshot('renamed value', after.r1000.text)
step('all untouched refs stable', stable === SCALE - 1)
step('touched entity swapped', before.r1000 !== after.r1000 && after.r1000.text === 'renamed')
step('sibling branch untouched', store.getState().meta.version === 1)
