// slice.js
// 3.1 createSlice 生成 Action 與 Reducer / 3.2 外觀改寫實質換引用 / 3.3 多切片組合
import { configureStore, createSlice } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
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

const filterSlice = createSlice({
    name: 'filter',
    initialState: { author: 'all' },
    reducers: {
        changed(state, action) {
            state.author = action.payload
        }
    }
})

const store = configureStore({
    reducer: {
        todos: todosSlice.reducer,
        filter: filterSlice.reducer
    }
})

const prev = store.getState()
store.dispatch(todosSlice.actions.added({ id: 't1', author: 'kai', text: 'read toolkit' }))
const next = store.getState()

snapshot('action type', todosSlice.actions.added({}).type)
snapshot('next', next)
step('push look mutates but swaps reference', prev !== next && prev.todos.items !== next.todos.items)
step('untouched slice keeps reference', prev.filter === next.filter)
step('slices own orthogonal branches', next.todos.items.length === 1 && next.filter.author === 'all')
