// listener.js
// 9.3 防抖取消：100ms 間隔連發兩次，300ms 防抖，只有第二次落子
import { configureStore, createSlice, createListenerMiddleware } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const formSlice = createSlice({
    name: 'form',
    initialState: { title: '', savedCount: 0, log: [] },
    reducers: {
        titleChanged(state, action) {
            state.title = action.payload
            state.log.push(action.payload)
        },
        saved(state) {
            state.savedCount = state.savedCount + 1
        }
    }
})

const listener = createListenerMiddleware()

listener.startListening({
    actionCreator: formSlice.actions.titleChanged,
    effect: async (action, api) => {
        api.cancelActiveListeners()
        await api.delay(300)
        api.dispatch(formSlice.actions.saved())
    }
})

const store = configureStore({
    reducer: { form: formSlice.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listener.middleware)
})

store.dispatch(formSlice.actions.titleChanged('hello'))
await new Promise((resolve) => setTimeout(resolve, 100))
store.dispatch(formSlice.actions.titleChanged('hello world'))
await new Promise((resolve) => setTimeout(resolve, 500))

const state = store.getState().form
snapshot('titles seen', state.log)
snapshot('savedCount', state.savedCount)
step('both inputs recorded', state.log.length === 2)
step('only latest effect lands', state.savedCount === 1)
step('latest value wins', state.title === 'hello world')
