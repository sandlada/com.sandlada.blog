// optimistic.js
// 8.4 樂觀雙路徑：成功 POST 即確認，404 路徑即回滾，最終只剩成功條目
import { configureStore, createSlice, createAsyncThunk } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const itemSaved = createAsyncThunk('items/save', async ({ item, url }, { rejectWithValue }) => {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
    })
    if (!response.ok) {
        return rejectWithValue({ item, reason: `http ${response.status}` })
    }
    return { item, server: await response.json() }
})

const itemsSlice = createSlice({
    name: 'items',
    initialState: { list: [] },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(itemSaved.pending, (state, action) => {
                state.list.push({ ...action.meta.arg.item, confirmed: false })
            })
            .addCase(itemSaved.fulfilled, (state, action) => {
                const target = state.list.find((entry) => entry.id === action.payload.item.id)
                if (target) {
                    target.confirmed = true
                }
            })
            .addCase(itemSaved.rejected, (state, action) => {
                const failed = action.payload.item
                state.list = state.list.filter((entry) => entry.id !== failed.id)
            })
    }
})

const store = configureStore({
    reducer: { items: itemsSlice.reducer }
})

await store.dispatch(itemSaved({
    item: { id: 'good', title: 'real post' },
    url: 'https://jsonplaceholder.typicode.com/posts'
}))
await store.dispatch(itemSaved({
    item: { id: 'bad', title: 'doomed post' },
    url: 'https://jsonplaceholder.typicode.com/no-such-endpoint'
}))

const list = store.getState().items.list
snapshot('list', list)
step('success path confirmed', list.some((entry) => entry.id === 'good' && entry.confirmed === true))
step('failure path rolled back', list.some((entry) => entry.id === 'bad') === false)
step('only survivor remains', list.length === 1)
