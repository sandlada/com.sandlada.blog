// adapter.js
// 4.2 createEntityAdapter 定義 ID 與排序 / 4.3 引用穩定驗證
import { configureStore, createSlice, createEntityAdapter } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const booksAdapter = createEntityAdapter({
    selectId: (book) => book.id,
    sortComparer: (a, b) => a.title.localeCompare(b.title)
})

const booksSlice = createSlice({
    name: 'books',
    initialState: booksAdapter.getInitialState(),
    reducers: {
        added: booksAdapter.addOne,
        received(state, action) {
            booksAdapter.setAll(state, action.payload)
        },
        renamed: booksAdapter.updateOne
    }
})

const store = configureStore({
    reducer: { books: booksSlice.reducer }
})

store.dispatch(booksSlice.actions.received([
    { id: 'b2', title: 'toolkit' },
    { id: 'b1', title: 'adapter' },
    { id: 'b3', title: 'slice' }
]))

const selectors = booksAdapter.getSelectors((state) => state.books)
const ordered = selectors.selectAll(store.getState()).map((book) => book.id)
snapshot('ordered ids', ordered)
step('sorted by title', JSON.stringify(ordered) === JSON.stringify(['b1', 'b3', 'b2']))
step('selectById hits', selectors.selectById(store.getState(), 'b2').title === 'toolkit')

const before = store.getState().books.entities
store.dispatch(booksSlice.actions.renamed({ id: 'b1', changes: { title: 'adapter v2' } }))
const after = store.getState().books.entities
step('touched entity swapped', before.b1 !== after.b1)
step('untouched entities stable', before.b2 === after.b2 && before.b3 === after.b3)
