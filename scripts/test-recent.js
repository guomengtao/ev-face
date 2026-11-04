/**
 * recent.js 逻辑单测（无框架，直接 node 跑）
 * 用法：npm run test:recent
 *
 * 覆盖四类：非法输入、同 id 去重方向、排序截断、无 storage 时降级不抛。
 * 其中"去重方向"是真实缺陷回归项 —— 曾把最早那条留下（见 recent.js 注释）。
 */

var assert = require("assert")
var path = require("path")
var R = require(path.join(__dirname, "..", "src", "utils", "recent.js"))

var cases = 0
function ok(name, fn) {
  fn()
  cases++
  console.log("  ✓ " + name)
}

console.log("recent.js 单测")

ok("非法输入全部清零（null / 字符串 / 缺字段 / ts 非数字）", function () {
  assert.deepStrictEqual(R.sanitize(null), [])
  assert.deepStrictEqual(R.sanitize("x"), [])
  assert.deepStrictEqual(R.sanitize([{}, { id: "" }, { id: "a" }, { id: "b", ts: "9" }]), [])
})

ok("同 id 去重保留 ts 最大（新值在后）", function () {
  assert.deepStrictEqual(
    R.sanitize([
      { id: "a", ts: 100 },
      { id: "a", ts: 300 },
      { id: "b", ts: 200 }
    ]),
    [
      { id: "a", ts: 300 },
      { id: "b", ts: 200 }
    ]
  )
})

ok("同 id 去重保留 ts 最大（新值在前）", function () {
  assert.deepStrictEqual(R.sanitize([{ id: "a", ts: 300 }, { id: "a", ts: 100 }]), [{ id: "a", ts: 300 }])
})

ok("按 ts 降序并截断到上限 3", function () {
  var out = R.sanitize([
    { id: "a", ts: 1 },
    { id: "b", ts: 5 },
    { id: "c", ts: 3 },
    { id: "d", ts: 9 }
  ])
  assert.deepStrictEqual(
    out.map(function (x) {
      return x.id
    }),
    ["d", "b", "c"]
  )
  assert.strictEqual(out.length, R.MAX_ITEMS)
})

ok("无 storage 时 loadRecent 回空数组", function () {
  var got = null
  R.loadRecent(function (v) {
    got = v
  })
  assert.deepStrictEqual(got, [])
})

ok("无 storage 时 markRecent 不抛且回调必达（含空 id / null）", function () {
  var called = false
  R.markRecent("metal", function () {
    called = true
  })
  assert.strictEqual(called, true)
  R.markRecent("", function () {})
  R.markRecent(null, function () {})
})

console.log("\n✅ 全部通过（" + cases + " 组）")
