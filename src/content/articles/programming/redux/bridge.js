// bridge.js
// 9.6 真跨執行緒同步：Worker 內跑 Store，主執行緒只傳 Action；函數載荷真拋 DataCloneError
import { step, snapshot } from './assert.js'

const worker = new Worker(new URL('./bridge-worker.js', import.meta.url), { type: 'module' })

function syncAction(action) {
    return new Promise((resolve) => {
        worker.onmessage = (event) => resolve(event.data)
        worker.postMessage(action)
    })
}

const synced = await syncAction({ type: 'todos/added', payload: { id: 't1', text: 'from main' } })
snapshot('worker state', synced)
step('action crossed thread and reduced', synced.todos.items.length === 1 && synced.todos.items[0].id === 't1')

// 反例：含函數的 Action 過不了 structured clone，當場拋錯而非靜默丟失
let cloneError = null
try {
    worker.postMessage({ type: 'todos/added', payload: { run: () => {} } })
    await new Promise((resolve) => setTimeout(resolve, 500))
} catch (error) {
    cloneError = error
}
snapshot('clone error', cloneError && cloneError.name)
step('function payload throws DataCloneError', cloneError !== null && cloneError.name === 'DataCloneError')

worker.terminate()
