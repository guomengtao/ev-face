/**
 * 最近使用表盘 —— LRU 持久化
 * 规格：docs/信息架构-首页与列表页.md §6.5
 *
 * 三条硬约束：
 *   1. 只存 id，不存名称/路由 —— 表盘改名后历史自动跟随注册表刷新
 *   2. 上限 3 条 —— 首页用 1 张，但结构一次定死，改展示不改存储
 *   3. 存储不可用一律降级为"无记录" —— 首页隐藏该区块，绝不因此白屏
 *
 * 调用点：每个表盘页的 onShow 里 markRecent("<id>")。
 * gen-routes.js 会校验每个注册表 id 在对应页面里存在该字面量，漏写即构建失败。
 */

var STORAGE_KEY = "evface_recent_v1"
var MAX_ITEMS = 3
var THROTTLE_MS = 60 * 1000
/* 读超时：超过这个时间还没回调就当"无记录"，避免首页被一次哑火卡成空屏 */
var READ_TIMEOUT_MS = 400

function isNum(v) {
  return typeof v === "number" && isFinite(v)
}

/* 单测注入用：真实环境下恒为 null，不参与运行时逻辑 */
var storageProvider = null

function setStorageProvider(fn) {
  storageProvider = typeof fn === "function" ? fn : null
}

/* ── 取 @system.storage；拿不到就返回 null，调用方走降级 ── */
function getStorage() {
  if (storageProvider) {
    try {
      return storageProvider() || null
    } catch (e) {
      return null
    }
  }
  try {
    var s = require("@system.storage")
    return s || null
  } catch (e) {
    return null
  }
}

/* ── 清洗：丢非法条目 + 同 id 去重（保留 ts 最新）+ 按 ts 降序 + 截断 ──
   注意：不能"见过就跳过"——那样同 id 保留的是最早一条（写坏的存储里常出现
   旧值在前、新值在后，去重后最近使用会永远停在最老那次）。必须先比 ts 再取大。 */
function sanitize(raw) {
  if (!Array.isArray(raw)) return []
  var best = {}
  for (var i = 0; i < raw.length; i++) {
    var it = raw[i]
    if (!it || typeof it.id !== "string" || it.id === "" || !isNum(it.ts)) continue
    var prev = best[it.id]
    if (!prev || it.ts > prev.ts) best[it.id] = { id: it.id, ts: it.ts }
  }
  var out = []
  for (var k in best) {
    if (Object.prototype.hasOwnProperty.call(best, k)) out.push(best[k])
  }
  out.sort(function (a, b) {
    return b.ts - a.ts
  })
  return out.slice(0, MAX_ITEMS)
}

/**
 * 兼容两种 storage 回调形态：
 *   - Vela 部分版本：success(res) 的 res 即值本身
 *   - 部分版本：res.value 才是值
 * 且值可能是 JSON 字符串（统一按字符串存，跨端最稳）。
 */
function pickValue(res) {
  if (res === null || res === undefined) return null
  if (Array.isArray(res)) return res
  if (typeof res === "object" && Array.isArray(res.value)) return res.value
  var text = typeof res === "string" ? res : res && typeof res.value === "string" ? res.value : null
  if (!text) return null
  try {
    var parsed = JSON.parse(text)
    return Array.isArray(parsed) ? parsed : null
  } catch (e) {
    return null
  }
}

function readRaw(storage, cb) {
  try {
    storage.get({
      key: STORAGE_KEY,
      success: function (res) {
        cb(pickValue(res))
      },
      fail: function () {
        cb(null)
      }
    })
  } catch (e) {
    cb(null)
  }
}

function writeRaw(storage, list, cb) {
  try {
    storage.set({
      key: STORAGE_KEY,
      value: JSON.stringify(list),
      success: function () {
        if (cb) cb()
      },
      fail: function () {
        if (cb) cb()
      }
    })
  } catch (e) {
    if (cb) cb()
  }
}

/**
 * 记录一次使用。已排第一且 60 秒内 → 不写存储（抬手频率高，避免反复磨损 flash）。
 * cb 可选，只表示"写完了"，不保证成功。
 */
function markRecent(id, cb) {
  if (typeof id !== "string" || id === "") {
    if (cb) cb()
    return
  }
  var storage = getStorage()
  if (!storage) {
    if (cb) cb()
    return
  }
  var now = Date.now()
  readRaw(storage, function (raw) {
    var list = sanitize(raw)
    if (list.length > 0 && list[0].id === id && now - list[0].ts < THROTTLE_MS) {
      if (cb) cb()
      return
    }
    var rest = []
    for (var i = 0; i < list.length; i++) {
      if (list[i].id !== id) rest.push(list[i])
    }
    rest.unshift({ id: id, ts: now })
    writeRaw(storage, rest.slice(0, MAX_ITEMS), cb)
  })
}

/**
 * 读取最近使用（已清洗、已排序、已截断）。
 * 注意：不做"是否还在注册表里"的归属校验 —— 那是消费侧的职责，
 * 首页本来就要用注册表解析名称与路由，解析不到自然跳过。此处不 require 注册表，
 * 保持本模块零耦合、可单独测试。
 *
 * 必须带看门狗：Vela 的 @system.storage 存在"既不回调 success 也不回调 fail"
 * 的情况（本工程已实测：首页整屏空白，无任何报错）。没有超时兜底，调用方就会
 * 永远等不到结果，页面停在空态。超时按"无记录"处理，宁缺不卡。
 */
function loadRecent(cb, timeoutMs) {
  if (typeof cb !== "function") return
  var done = false
  function finish(list) {
    if (done) return
    done = true
    cb(list)
  }
  var storage = getStorage()
  if (!storage) {
    finish([])
    return
  }
  var wait = isNum(timeoutMs) && timeoutMs > 0 ? timeoutMs : READ_TIMEOUT_MS
  var timer = setTimeout(function () {
    finish([])
  }, wait)
  readRaw(storage, function (raw) {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    finish(sanitize(raw))
  })
}

module.exports = {
  STORAGE_KEY: STORAGE_KEY,
  MAX_ITEMS: MAX_ITEMS,
  markRecent: markRecent,
  loadRecent: loadRecent,
  sanitize: sanitize,
  setStorageProvider: setStorageProvider
}
