// persist.js
// 8.3 全量快照落檔往返 vs 增量 Action 重放：位元組數與等價性同表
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

const store = configureStore({
    reducer: { todos: todosSlice.reducer }
})

const actions = [
    todosSlice.actions.added({ id: 't1', text: 'persist me' }),
    todosSlice.actions.added({ id: 't2', text: 'replay me' })
]
for (const action of actions) {
    store.dispatch(action)
}

// 全量路徑：快照寫暫存檔再讀回
const snapshotPath = await Deno.makeTempFile({ prefix: 'redux-snapshot-', suffix: '.json' })
await Deno.writeTextFile(snapshotPath, JSON.stringify(store.getState()))
const restored = JSON.parse(await Deno.readTextFile(snapshotPath))
await Deno.remove(snapshotPath)

// 增量路徑：同一 Action 序列在初始態上重放
const replayed = actions.reduce(todosSlice.reducer, todosSlice.getInitialState())

const snapshotBytes = JSON.stringify(store.getState()).length
const logBytes = JSON.stringify(actions).length
snapshot('snapshot bytes', snapshotBytes)
snapshot('log bytes', logBytes)
snapshot('actions logged', actions.length)
step('snapshot roundtrip equals live state', JSON.stringify(restored) === JSON.stringify(store.getState()))
step('replay equals live slice', JSON.stringify(replayed) === JSON.stringify(store.getState().todos))
step('snapshot carries full state shape', restored.todos.items.length === 2)
