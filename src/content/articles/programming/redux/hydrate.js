// hydrate.js
// 8.4 preloadedState 水合：快照讀回後灌進 configureStore，驗證既有資料可續寫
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

const origin = configureStore({
    reducer: { todos: todosSlice.reducer }
})

origin.dispatch(todosSlice.actions.added({ id: 't1', text: 'persist me' }))
origin.dispatch(todosSlice.actions.added({ id: 't2', text: 'replay me' }))

// 全量路徑：快照寫暫存檔再讀回
const snapshotPath = await Deno.makeTempFile({ prefix: 'redux-hydrate-', suffix: '.json' })
await Deno.writeTextFile(snapshotPath, JSON.stringify(origin.getState()))
const persisted = JSON.parse(await Deno.readTextFile(snapshotPath))
await Deno.remove(snapshotPath)

// 水合：讀回內容當作 preloadedState
const hydrated = configureStore({
    reducer: { todos: todosSlice.reducer },
    preloadedState: persisted
})

const hydratedState = hydrated.getState()
snapshot('hydrated', hydratedState)
step('hydrated store equals persisted snapshot', JSON.stringify(hydratedState) === JSON.stringify(persisted))
step('hydrated store equals live state', JSON.stringify(hydratedState) === JSON.stringify(origin.getState()))

// 水合後可續寫，既有資料不被覆蓋
hydrated.dispatch(todosSlice.actions.added({ id: 't3', text: 'after hydrate' }))
const afterWrite = hydrated.getState().todos
step('dispatch after hydrate keeps loaded data', afterWrite.items.length === 3 && afterWrite.items[0].id === 't1')
step('new item appended after hydrate', afterWrite.items[2].id === 't3')
step('original store untouched', origin.getState().todos.items.length === 2)
