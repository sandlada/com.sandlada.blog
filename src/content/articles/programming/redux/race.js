// race.js
// 6.2 真競態消除：連發兩次 POST，中止第一次，斷言一敗一勝且勝者為第二次
import { configureStore, createSlice, createAsyncThunk } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const draftSaved = createAsyncThunk('drafts/save', async (draft, { signal }) => {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft)
    })
    return response.json()
})

const draftsSlice = createSlice({
    name: 'drafts',
    initialState: { status: 'idle', saved: null, aborted: 0 },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(draftSaved.pending, (state) => {
                state.status = 'pending'
            })
            .addCase(draftSaved.fulfilled, (state, action) => {
                state.status = 'idle'
                state.saved = action.meta.arg
            })
            .addCase(draftSaved.rejected, (state, action) => {
                state.status = 'idle'
                if (action.meta.aborted === true) {
                    state.aborted = state.aborted + 1
                }
            })
    }
})

const store = configureStore({
    reducer: { drafts: draftsSlice.reducer }
})

const first = store.dispatch(draftSaved({ title: 'first' }))
const second = store.dispatch(draftSaved({ title: 'second' }))
first.abort()
await Promise.allSettled([first, second])

const state = store.getState().drafts
snapshot('saved', state.saved)
snapshot('aborted', state.aborted)
step('first request aborted', state.aborted === 1)
step('winner is the second draft', state.saved !== null && state.saved.title === 'second')
step('store idle after race', state.status === 'idle')
