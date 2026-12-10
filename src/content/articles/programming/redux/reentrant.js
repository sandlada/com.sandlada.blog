// reentrant.js
// 9.8 dispatch 重入：Reducer 內 dispatch 必被擋下，生產包與開發包給出不同訊息；Thunk 內 dispatch 合法且順序可預期
// 註：Redux 生產包把錯誤訊息壓成「Minified Redux error #N」，開發包才給完整文案
import {
    configureStore as configureProd,
    createSlice as createSliceProd,
    createAsyncThunk as createAsyncThunkProd
} from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import {
    configureStore as configureDev,
    createSlice as createSliceDev
} from 'https://esm.sh/@reduxjs/toolkit@2.12.0?dev'
import { step, snapshot } from './assert.js'

// 一、Reducer 內 dispatch：兩個建置各擋一次
function attemptIllegalDispatch(configureStore, createSlice) {
    let store = null
    const counterSlice = createSlice({
        name: 'counter',
        initialState: { value: 0 },
        reducers: {
            bumped(state) {
                state.value = state.value + 1
            },
            illegal(state) {
                // Reducer 內 dispatch：Redux 明確禁止
                store.dispatch(counterSlice.actions.bumped())
            }
        }
    })
    store = configureStore({
        reducer: { counter: counterSlice.reducer }
    })
    let error = null
    try {
        store.dispatch(counterSlice.actions.illegal())
    } catch (err) {
        error = err
    }
    return { error, value: store.getState().counter.value }
}

const prod = attemptIllegalDispatch(configureProd, createSliceProd)
const dev = attemptIllegalDispatch(configureDev, createSliceDev)

snapshot('prod error', prod.error && prod.error.message)
snapshot('dev error', dev.error && dev.error.message)
step('dispatch inside reducer throws', prod.error !== null && dev.error !== null)
step('prod build reports redux error 9', prod.error.message.includes('Minified Redux error #9'))
step('dev build reports reducer store guard', dev.error.message.includes('may not call store.getState()'))
step('state unchanged after rejected dispatch', prod.value === 0 && dev.value === 0)

// 二、Thunk 內 dispatch：合法，順序可預期
const order = []
const notifications = []
let thunkStore = null
const thunkSlice = createSliceProd({
    name: 'counter',
    initialState: { value: 0 },
    reducers: {
        bumped(state) {
            state.value = state.value + 1
        }
    }
})
thunkStore = configureProd({
    reducer: { counter: thunkSlice.reducer }
})
thunkStore.subscribe(() => {
    const value = thunkStore.getState().counter.value
    notifications.push(value)
    order.push(`subscriber:${value}`)
})

const runOuter = createAsyncThunkProd('counter/outer', async () => {
    order.push('thunk-start')
    thunkStore.dispatch(thunkSlice.actions.bumped())
    order.push('thunk-end')
    return 'done'
})

await thunkStore.dispatch(runOuter())
const finalValue = thunkStore.getState().counter.value
snapshot('order', order)
snapshot('notifications', notifications)
snapshot('final value', finalValue)
step('nested dispatch in thunk is ordered', JSON.stringify(order) === JSON.stringify([
    'subscriber:0',
    'thunk-start',
    'subscriber:1',
    'thunk-end',
    'subscriber:1'
]))
step('nested dispatch reached the store', finalValue === 1)
step('subscriber notified on every dispatch', notifications.length === 3 && new Set(notifications).size === 2)
