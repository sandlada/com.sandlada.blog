// counter-bad.js
// 2.1 分散變數壞味道：基於過期讀取的插隊讓錢憑空消失
import { step, snapshot } from './assert.js'

let accountA = 100
let accountB = 0

function transferBroken(amount) {
    const observed = accountA
    accountA = accountA - amount
    interleavedWithdraw(observed, 80)
    accountB = accountB + amount
}

function interleavedWithdraw(observed, amount) {
    if (observed >= amount) {
        accountA = accountA - amount
    }
}

transferBroken(100)
snapshot('accountA', accountA)
snapshot('accountB', accountB)
snapshot('total', accountA + accountB)
step('stale read loses money, total is not 100', accountA + accountB !== 100)
