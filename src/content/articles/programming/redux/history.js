// history.js
// 8.1 高階 Slice 封裝 Past Present Future / 8.2 Undo Redo 與空棧行為
import { configureStore, createSlice, current } from 'https://esm.sh/@reduxjs/toolkit@2.12.0'
import { step, snapshot } from './assert.js'

const formSlice = createSlice({
    name: 'form',
    initialState: { title: '' },
    reducers: {
        titleChanged(state, action) {
            state.title = action.payload
        }
    }
})

function undoable(slice) {
    return createSlice({
        name: `${slice.name}History`,
        initialState: { past: [], present: slice.getInitialState(), future: [] },
        reducers: {
            undone(state) {
                const prev = state.past.pop()
                if (prev) {
                    state.future.unshift(state.present)
                    state.present = prev
                }
            },
            redone(state) {
                const next = state.future.shift()
                if (next) {
                    state.past.push(state.present)
                    state.present = next
                }
            }
        },
        extraReducers: (builder) => {
            builder.addMatcher(
                (action) => action.type.startsWith(`${slice.name}/`),
                (state, action) => {
                    // draft 不可直接入棧：內層歸約會原地改寫同一 draft 造成別名污染
                    state.past.push(current(state.present))
                    state.present = slice.reducer(state.present, action)
                    state.future = []
                }
            )
        }
    })
}

const historySlice = undoable(formSlice)

const store = configureStore({
    reducer: { formHistory: historySlice.reducer }
})

store.dispatch(formSlice.actions.titleChanged('first'))
store.dispatch(formSlice.actions.titleChanged('second'))
store.dispatch(formSlice.actions.titleChanged('third'))
const grown = store.getState().formHistory
snapshot('past length after 3 edits', grown.past.length)
step('past grows with every action', grown.past.length === 3)

store.dispatch(historySlice.actions.undone())
const undone = store.getState().formHistory
snapshot('present after undo', undone.present)
step('undo returns to second', undone.present.title === 'second')
step('future holds third', undone.future.length === 1 && undone.future[0].title === 'third')

store.dispatch(historySlice.actions.redone())
const redone = store.getState().formHistory
step('redo returns to third', redone.present.title === 'third')
step('future drained', redone.future.length === 0)

// 空棧 undo 是空操作，不崩潰不改狀態
const emptyStore = configureStore({ reducer: { formHistory: historySlice.reducer } })
const pristine = emptyStore.getState().formHistory
emptyStore.dispatch(historySlice.actions.undone())
step('undo on empty past is no-op', emptyStore.getState().formHistory.present.title === pristine.present.title)
