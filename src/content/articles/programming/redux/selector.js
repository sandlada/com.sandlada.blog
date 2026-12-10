// selector.js
// 5.1 createSelector 按作者過濾 / 5.2 記憶化證明 / 雙寫不一致反例
import { configureStore, createSlice, createSelector } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const todosSlice = createSlice({
    name: 'todos',
    initialState: { items: [] },
    reducers: {
        added(state, action) {
            state.items.push(action.payload)
        }
    },
    selectors: {
        selectItems: (state) => state.items
    }
})

const { selectItems } = todosSlice.selectors

const selectByAuthor = createSelector(
    [selectItems, (state, author) => author],
    (items, author) => items.filter((item) => item.author === author)
)

const store = configureStore({
    reducer: { todos: todosSlice.reducer }
})

store.dispatch(todosSlice.actions.added({ id: 't1', author: 'kai', text: 'read' }))
store.dispatch(todosSlice.actions.added({ id: 't2', author: 'lee', text: 'write' }))

const first = selectByAuthor(store.getState(), 'kai')
const second = selectByAuthor(store.getState(), 'kai')
snapshot('recomputations after same input twice', selectByAuthor.recomputations())
step('same input returns same reference', first === second)
step('recomputed once', selectByAuthor.recomputations() === 1)

selectByAuthor(store.getState(), 'lee')
step('new input recomputes', selectByAuthor.recomputations() === 2)

// 反例：把派生值存進 Store，改原料忘改派生即不一致
const stale = { items: store.getState().todos.items, kaiCount: 1 }
store.dispatch(todosSlice.actions.added({ id: 't3', author: 'kai', text: 'review' }))
step('stored derivation goes stale', stale.kaiCount !== selectByAuthor(store.getState(), 'kai').length)
