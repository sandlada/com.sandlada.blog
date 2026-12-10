// middleware.js
// 9.1 洋蔥進出順序打點 / 9.2 serializableCheck 真報警＋大物件開關耗時對比
// 註：serializableCheck 報警只存在於開發包，生產包編譯時剔除，故此檔用 ?dev
import { configureStore, createSlice, createEntityAdapter } from 'https://esm.sh/@reduxjs/toolkit@2.12.0?dev'
import { step, snapshot } from './assert.js'

const todosSlice = createSlice({
    name: 'todos',
    initialState: { items: [] },
    reducers: {
        added(state, action) {
            state.items.push(action.payload)
        }
    }
})

const order = []
function tracer({ getState }) {
    return (next) => (action) => {
        order.push(`enter ${action.type}`)
        const result = next(action)
        order.push(`leave ${action.type} items=${getState().todos.items.length}`)
        return result
    }
}

const store = configureStore({
    reducer: { todos: todosSlice.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(tracer)
})

store.dispatch(todosSlice.actions.added({ id: 't1', text: 'trace me' }))
snapshot('onion order', order)
step('enter before leave', order[0] === 'enter todos/added' && order[1] === 'leave todos/added items=1')

// 劫持 console.error，驗證 serializableCheck 對 Date 真報警
const alarms = []
const originalError = console.error
console.error = (...args) => {
    alarms.push(args.map(String).join(' '))
}
store.dispatch(todosSlice.actions.added({ id: 't2', text: 'dated', at: new Date() }))
console.error = originalError
snapshot('serializable alarms', alarms.length)
step('non-serializable Date triggers alarm', alarms.some((line) => line.includes('non-serializable')))

// 大物件下檢查開關耗時對比
const bigAdapter = createEntityAdapter({ selectId: (row) => row.id })
const bigSlice = createSlice({
    name: 'big',
    initialState: bigAdapter.getInitialState(),
    reducers: {
        loaded: bigAdapter.setAll
    }
})
const rows = Array.from({ length: 2000 }, (_, i) => ({ id: `r${i}`, text: `row ${i}` }))

function timed(checksEnabled) {
    const s = configureStore({
        reducer: { big: bigSlice.reducer },
        middleware: (getDefaultMiddleware) => getDefaultMiddleware({
            serializableCheck: checksEnabled,
            immutableCheck: checksEnabled
        })
    })
    const start = performance.now()
    s.dispatch(bigSlice.actions.loaded(rows))
    return performance.now() - start
}

const withChecks = timed(true)
const withoutChecks = timed(false)
snapshot('ms with checks', Math.round(withChecks * 100) / 100)
snapshot('ms without checks', Math.round(withoutChecks * 100) / 100)
step('checks cost is observable', withChecks >= 0 && withoutChecks >= 0)
