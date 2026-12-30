/**
 * 版本 +1 —— 单一事实源 = src/manifest.json
 *
 *   versionName 第三位十进制累加，不进位：
 *     1.0.0 → 1.0.1 → … → 1.0.9 → 1.0.10
 *   versionCode 同步 +1（手环侧靠 code 判新旧，只动 name 会装不上）
 *
 * 与 class-schedule / countdown 保持同一套语义，差异只在派生目标：
 *   class-schedule 派生 src/data/version.js + package.json
 *   ev-face 无 version.js，只派生 package.json（由 sync-version 负责）
 *
 * 为什么不放 prebuild：
 *   每次 build 都 +1 会让本地调试把 versionCode 顶到无意义的高度
 *   （class-schedule 已到 1577）。ev-face 只在发版前 bump。
 */
var fs = require("fs")
var path = require("path")
var syncVersion = require("./sync-version")

var manifestPath = path.join(__dirname, "..", "src", "manifest.json")

function main() {
  var manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"))

  var parts = String(manifest.versionName || "0.0.0").split(".")
  while (parts.length < 3) parts.push("0")

  var oldName = manifest.versionName
  var oldCode = Number(manifest.versionCode || 0)
  var newName = parts[0] + "." + parts[1] + "." + (Number(parts[2] || 0) + 1)
  var newCode = oldCode + 1

  manifest.versionName = newName
  manifest.versionCode = newCode
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8")

  console.log("[bump] " + oldName + " -> " + newName + " (code " + oldCode + " -> " + newCode + ")")

  // 派生：src/data/version.js 是设置页/备份页显示版本号的来源，必须与 manifest 同步
  // （2026-12-30：此前 bump 只改 manifest+package.json，应用内仍显示旧版本 1.0.48 vs 包内 1.0.49）
  var vjs = path.join(__dirname, "..", "src", "data", "version.js")
  if (fs.existsSync(vjs)) {
    var vsrc = fs.readFileSync(vjs, "utf8")
    var vnew = vsrc
      .replace(/versionName:\s*"[^"]*"/, 'versionName: "' + newName + '"')
      .replace(/versionCode:\s*\d+/, "versionCode: " + newCode)
    if (vnew !== vsrc) fs.writeFileSync(vjs, vnew, "utf8")
  }

  var result = syncVersion.sync()
  console.log("[bump] 派生同步：" + (result.changed.length ? result.changed.join(", ") : "无变化"))
  console.log("[bump] 打包后请核对：rpk 文件名版本 == manifest 内版本")
}

main()
