// assert.js
// 全篇共享驗證基建：step 印 ok 行，失敗拋錯非零退出
import { assertEquals, assert } from 'https://deno.land/std@0.224.0/assert/mod.ts'

export function step(name, cond) {
    assert(cond, `FAILED - ${name}`)
    console.log(`ok - ${name}`)
}

export function snapshot(label, value) {
    console.log(`${label}: ${JSON.stringify(value)}`)
}

export { assertEquals }
