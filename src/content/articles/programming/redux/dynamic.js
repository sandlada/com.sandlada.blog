// dynamic.js
// 9.5 真注入真清理：inject 前分支不存在，inject 後可分發，replaceReducer 後孤島消失
import { configureStore, createSlice, combineSlices } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const staticSlice = createSlice({
    name: 'static',
    initialState: { ready: true },
    reducers: {}
})

const lazySlice = createSlice({
    name: 'lazy',
    initialState: { loaded: false, count: 0 },
    reducers: {
        touched(state) {
            state.count = state.count + 1
        }
    }
})

const rootReducer = combineSlices(staticSlice).withLazyLoadedSlices()
const store = configureStore({ reducer: rootReducer })

snapshot('lazy before inject', store.getState().lazy)
step('branch absent before inject', store.getState().lazy === undefined)

rootReducer.inject(lazySlice)
store.dispatch({ type: 'reinit-marker' })
snapshot('lazy after inject', store.getState().lazy)
step('branch appears after inject', store.getState().lazy !== undefined && store.getState().lazy.count === 0)

store.dispatch(lazySlice.actions.touched())
step('injected slice dispatches', store.getState().lazy.count === 1)

// 真清理：換回純靜態 reducer，孤島狀態消失；舊快照引用即洩漏源
const leaked = store.getState().lazy
store.replaceReducer(combineSlices(staticSlice))
store.dispatch({ type: 'cleanup-marker' })
snapshot('lazy after unload', store.getState().lazy)
step('island state removed after unload', store.getState().lazy === undefined)
step('held snapshot leaks by design', leaked !== undefined && leaked.count === 1)
