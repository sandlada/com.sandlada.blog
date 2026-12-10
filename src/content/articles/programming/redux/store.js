// store.js
// 2.2 configureStore 十行跑通 / 2.3 快照唯讀與 dispatch 唯一入口
import { configureStore, createSlice } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const counterSlice = createSlice({
    name: 'counter',
    initialState: { value: 0 },
    reducers: {
        incremented(state) {
            state.value = state.value + 1
        }
    }
})

const store = configureStore({
    reducer: counterSlice.reducer
})

const seen = []
store.subscribe(() => {
    seen.push(store.getState().value)
})

const before = store.getState()
store.dispatch(counterSlice.actions.incremented())
store.dispatch(counterSlice.actions.incremented())
const after = store.getState()

snapshot('before', before)
snapshot('after', after)
snapshot('seen', seen)
step('snapshot frozen across dispatch', before.value === 0 && after.value === 2)
step('new reference after dispatch', before !== after)
step('subscriber log equals dispatch sequence', JSON.stringify(seen) === JSON.stringify([1, 2]))
