// thunk.js
// 6.1 createAsyncThunk 真請求三態：GET jsonplaceholder 文章，訂閱記錄 status 時間線
import { configureStore, createSlice, createAsyncThunk } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const postFetched = createAsyncThunk('posts/fetch', async (id) => {
    const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`)
    if (!response.ok) {
        throw new Error(`http ${response.status}`)
    }
    return response.json()
})

const postsSlice = createSlice({
    name: 'posts',
    initialState: { status: 'idle', current: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(postFetched.pending, (state) => {
                state.status = 'pending'
            })
            .addCase(postFetched.fulfilled, (state, action) => {
                state.status = 'idle'
                state.current = action.payload
            })
            .addCase(postFetched.rejected, (state) => {
                state.status = 'failed'
            })
    }
})

const store = configureStore({
    reducer: { posts: postsSlice.reducer }
})

const timeline = []
store.subscribe(() => {
    timeline.push(store.getState().posts.status)
})

await store.dispatch(postFetched(1))
const state = store.getState().posts
snapshot('timeline', timeline)
snapshot('fetched id', state.current && state.current.id)
step('timeline is pending,idle', JSON.stringify(timeline) === JSON.stringify(['pending', 'idle']))
step('real post arrived', state.current !== null && state.current.id === 1 && typeof state.current.title === 'string')
