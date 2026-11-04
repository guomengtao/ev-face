#!/usr/bin/env node
/**
 * 从 src/data/faces-registry.js 生成 manifest.router.pages 里的表盘段。
 * 规格：docs/信息架构-首页与列表页.md §6.3
 *
 * 为什么必须生成：20 款表盘时手写 router 必漏项，漏了就是点进去白屏，
 * 而白屏在模拟器上不一定复现、在手环上才发现。
 *
 * 同时做三项校验（任一失败即退出码 1，构建中止）：
 *   1. 注册表字段完整、id 唯一、route 形如 /pages/xxx、thumb 必须是 t-<id>
 *   2. route 对应的 .ux 真实存在
 *   3. 该页面里出现 markRecent("<id>") 字面量 —— 防"新增表盘忘了记最近使用"，
 *      那种漏法没有任何运行时报错，只会让首页区块静默失效
 *
 * 用法：
 *   node scripts/gen-routes.js          校验并写入（幂等，无变化不落盘）
 *   node scripts/gen-routes.js --check  只校验，发现 manifest 与注册表不一致则失败
 */

var fs = require("fs")
var path = require("path")

var ROOT = path.join(__dirname, "..")
var SRC = path.join(ROOT, "src")
var MANIFEST_PATH = path.join(SRC, "manifest.json")
var REGISTRY_PATH = path.join(SRC, "data", "faces-registry.js")

/* 表盘页统一用此前缀，生成时整段替换；其余页面（index / faces）原样保留 */
var FACE_ROUTE_PREFIX = "pages/watch-face-"

var REQUIRED = ["id", "name", "desc", "route", "thumb", "shapes", "tags", "featured", "since"]

function die(errors) {
  console.error("")
  console.error("❌ gen-routes 校验失败（" + errors.length + " 项）")
  console.error("")
  errors.forEach(function (e, i) {
    console.error("  " + (i + 1) + ". " + e)
  })
  console.error("")
  console.error("新增一款表盘需要三件事，缺一不可：")
  console.error("  ① src/data/faces-registry.js 加一条")
  console.error('  ② 建 src/pages/watch-face-xxx/watch-face-xxx.ux')
  console.error('  ③ 该页 onShow 里写 markRecent("<id>")')
  console.error("")
  process.exit(1)
}

function readRegistry() {
  if (!fs.existsSync(REGISTRY_PATH)) {
    die(["注册表不存在：" + path.relative(ROOT, REGISTRY_PATH)])
  }
  var list
  try {
    delete require.cache[require.resolve(REGISTRY_PATH)]
    list = require(REGISTRY_PATH)
  } catch (e) {
    die(["注册表无法加载：" + e.message])
  }
  if (!Array.isArray(list) || list.length === 0) {
    die(["注册表必须导出非空数组"])
  }
  return list
}

function pageFileOf(route) {
  var rel = route.replace(/^\//, "") // pages/watch-face-metal
  var name = rel.split("/").pop() // watch-face-metal
  return path.join(SRC, rel, name + ".ux")
}

function validate(list) {
  var errors = []
  var seenId = {}
  var seenRoute = {}

  list.forEach(function (item, i) {
    var where = "第 " + (i + 1) + " 条" + (item && item.id ? "（" + item.id + "）" : "")

    if (!item || typeof item !== "object") {
      errors.push(where + "：不是对象")
      return
    }

    REQUIRED.forEach(function (k) {
      if (item[k] === undefined || item[k] === null || item[k] === "") {
        errors.push(where + "：缺少字段 " + k)
      }
    })

    if (item.id) {
      if (seenId[item.id]) errors.push(where + "：id 重复（" + item.id + "），id 是最近使用的存储键，必须唯一")
      seenId[item.id] = true
    }

    if (item.route) {
      if (!/^\/pages\/[A-Za-z0-9_-]+$/.test(item.route)) {
        errors.push(where + "：route 必须形如 /pages/xxx，实际 " + item.route)
      } else {
        if (seenRoute[item.route]) errors.push(where + "：route 重复（" + item.route + "）")
        seenRoute[item.route] = true

        var file = pageFileOf(item.route)
        if (!fs.existsSync(file)) {
          errors.push(where + "：页面文件不存在 → " + path.relative(ROOT, file))
        } else if (item.id) {
          var body = fs.readFileSync(file, "utf8")
          var needle = 'markRecent("' + item.id + '")'
          if (body.indexOf(needle) < 0) {
            errors.push(
              where +
                "：页面里找不到 " +
                needle +
                "（最近使用不会记录，且无任何运行时报错）→ " +
                path.relative(ROOT, file)
            )
          }
        }
      }
    }

    if (item.id && item.thumb && item.thumb !== "t-" + item.id) {
      errors.push(where + "：thumb 必须是 t-" + item.id + "（约定 .t-<id>），实际 " + item.thumb)
    }

    if (item.shapes && (!Array.isArray(item.shapes) || item.shapes.length === 0)) {
      errors.push(where + "：shapes 必须是非空数组（pill / rect）")
    }
  })

  if (errors.length) die(errors)
}

/* 组装 router.pages：非表盘页原样保留顺序，表盘段整段重排为注册表顺序 */
function buildPages(existing, list) {
  var pages = {}
  Object.keys(existing).forEach(function (k) {
    if (k.indexOf(FACE_ROUTE_PREFIX) !== 0) pages[k] = existing[k]
  })
  list.forEach(function (item) {
    var key = item.route.replace(/^\//, "")
    pages[key] = { component: key.split("/").pop() }
  })
  return pages
}

function main() {
  var checkOnly = process.argv.indexOf("--check") >= 0
  var list = readRegistry()
  validate(list)

  var raw = fs.readFileSync(MANIFEST_PATH, "utf8")
  var manifest = JSON.parse(raw)
  if (!manifest.router || !manifest.router.pages) {
    die(["manifest.json 缺 router.pages"])
  }

  var before = manifest.router.pages
  manifest.router.pages = buildPages(before, list)
  var next = JSON.stringify(manifest, null, 2) + "\n"

  var beforeKeys = Object.keys(before)
  var afterKeys = Object.keys(manifest.router.pages)
  var added = afterKeys.filter(function (k) {
    return beforeKeys.indexOf(k) < 0
  })
  var removed = beforeKeys.filter(function (k) {
    return afterKeys.indexOf(k) < 0
  })

  if (next === raw) {
    console.log("✅ gen-routes：manifest 已与注册表一致（" + list.length + " 款表盘，无需改动）")
    return
  }

  if (checkOnly) {
    die([
      "manifest.router.pages 与注册表不一致（--check 模式不写文件）",
      "新增：" + (added.length ? added.join(", ") : "无"),
      "移除：" + (removed.length ? removed.join(", ") : "无"),
      "修复：node scripts/gen-routes.js"
    ])
  }

  fs.writeFileSync(MANIFEST_PATH, next, "utf8")
  console.log("✅ gen-routes：已按注册表写入 manifest（" + list.length + " 款表盘）")
  if (added.length) console.log("   新增路由：" + added.join(", "))
  if (removed.length) console.log("   移除路由：" + removed.join(", "))
}

main()
