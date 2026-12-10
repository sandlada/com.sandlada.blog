// listener-take.js
// 9.4 take：listener 等確認動作到來才落子，等待期間不重複執行
import { configureStore, createSlice, createListenerMiddleware } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const formSlice = createSlice({
    name: 'form',
    initialState: { title: '', confirmed: false, savedCount: 0 },
    reducers: {
        titleChanged(state, action) {
            state.title = action.payload
        },
        confirmed(state) {
            state.confirmed = true
        },
        saved(state) {
            state.savedCount = state.savedCount + 1
        }
    }
})

const order = []
const listener = createListenerMiddleware()

listener.startListening({
    actionCreator: formSlice.actions.titleChanged,
    effect: async (action, api) => {
        order.push('effect-entered')
        const [taken] = await api.take((candidate) => candidate.type === 'form/confirmed')
        order.push(`take-resolved:${taken.type}`)
        api.dispatch(formSlice.actions.saved())
        order.push('saved')
    }
})

const store = configureStore({
    reducer: { form: formSlice.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listener.middleware)
})

store.dispatch(formSlice.actions.titleChanged('hello'))
await new Promise((resolve) => setTimeout(resolve, 50))
const beforeConfirm = store.getState().form

store.dispatch(formSlice.actions.confirmed())
await new Promise((resolve) => setTimeout(resolve, 100))
const afterConfirm = store.getState().form

snapshot('order', order)
snapshot('before confirm savedCount', beforeConfirm.savedCount)
snapshot('after confirm savedCount', afterConfirm.savedCount)
step('effect waits for confirm', beforeConfirm.savedCount === 0 && beforeConfirm.confirmed === false)
step('lands once after confirm', afterConfirm.savedCount === 1)
step('take resolved on confirmed action', JSON.stringify(order) === JSON.stringify([
    'effect-entered',
    'take-resolved:form/confirmed',
    'saved'
]))
