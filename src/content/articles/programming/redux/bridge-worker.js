// bridge-worker.js
// 9.6 後台執行緒 Store：只收可序列化 Action，回傳唯讀狀態快照
import { configureStore, createSlice } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'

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

self.onmessage = (event) => {
    store.dispatch(event.data)
    self.postMessage(store.getState())
}
