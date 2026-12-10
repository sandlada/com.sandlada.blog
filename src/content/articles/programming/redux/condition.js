// condition.js
// 6.4 condition：請求發出前擋掉重複呼叫，同關鍵字第二次 dispatch 被跳過
import { configureStore, createSlice, createAsyncThunk } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const searched = createAsyncThunk('search/results', async (keyword) => {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts/1')
    if (!response.ok) {
        throw new Error(`http ${response.status}`)
    }
    const post = await response.json()
    return { keyword, postId: post.id }
}, {
    condition: (keyword, { getState }) => {
        const state = getState().search
        // 同一關鍵字且已有結果時不再重打
        return !(state.keyword === keyword && state.hits.length > 0)
    }
})

const searchSlice = createSlice({
    name: 'search',
    initialState: { status: 'idle', keyword: '', hits: [] },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(searched.pending, (state) => {
                state.status = 'pending'
            })
            .addCase(searched.fulfilled, (state, action) => {
                state.status = 'idle'
                state.keyword = action.payload.keyword
                state.hits.push(action.payload.postId)
            })
            .addCase(searched.rejected, (state) => {
                state.status = 'failed'
            })
    }
})

const store = configureStore({
    reducer: { search: searchSlice.reducer }
})

const timeline = []
store.subscribe(() => {
    timeline.push(store.getState().search.status)
})

// 第一次：條件成立，放行
await store.dispatch(searched('redux'))
const afterFirst = store.getState()
const timelineBeforeSkip = timeline.length

// 第二次：同關鍵字且已有結果，條件擋下
const skipped = await store.dispatch(searched('redux'))
const afterSecond = store.getState()
const timelineAfterSkip = timeline.length

// 第三次：不同關鍵字，放行
await store.dispatch(searched('immer'))
const afterThird = store.getState()

snapshot('skipped meta', skipped.meta)
snapshot('timeline', timeline)
step('first fetch landed', afterFirst.search.hits.length === 1 && afterFirst.search.keyword === 'redux')
step('second dispatch skipped by condition', skipped.meta.condition === true && afterSecond.search.hits.length === 1)
step('condition flag set without abort', skipped.meta.condition === true && skipped.meta.aborted === false)
step('no pending dispatched for skipped request', timelineAfterSkip === timelineBeforeSkip)
step('state reference unchanged after skip', afterSecond === afterFirst)
step('distinct keyword still fetched', afterThird.search.hits.length === 2 && afterThird.search.keyword === 'immer')
