# Vela 模拟器跑 Lua Hello World · 实测结论

> 2026-11-09 23:4x +0800 · 会话 `workbuddy-20261109-2319-6533` · 归属 `ev/ev-face`
> 验证对象：`evc-s4-1`（emulator-11002，miwear 镜像），三台 pre-4.0 实例做对照组

## 一句话结论

**能跑，且比网上教程简单得多：不需要 AIoT IDE、不需要 EasyFace、不需要 pwsh、不需要 GitHub、不需要注册 `watchface.db`。**
miwear 镜像的 `/bin` 里直接有一个 `lua 5.4.0` 可执行文件，`adb push` 一个脚本再 `adb shell lua <file>` 就结束。

## 实测输出（原样）

```
$ luac -p hello.lua && adb -s emulator-11002 push hello.lua /tmp/hello.lua
hello.lua: 1 file pushed, 0 skipped. 0.6 MB/s (124 bytes in 0.000s)

$ adb -s emulator-11002 shell "lua /tmp/hello.lua"
Hello, Vela!
Lua runtime: Lua 5.4
os.clock = 1325.100
```

`print` 的 stdout 直接回显到 adb 会话，无需抓串口、无需 debug console。
源码：`ev/ev-face/lua-poc/hello.lua`。

## 教程里哪条对、哪条不对

| 教程说法 | 实测判定 | 依据 |
|---|---|---|
| 镜像必须带 `miwear`，否则没有 Lua 运行时 | ✅ **成立** | 三台 `vela-pre-4.0` 实例（11000/11004/11006）`lua -v` 全无输出；miwear 实例返回 `Lua 5.4.0` |
| 代码放 `src/lua/app/app.lua` | ⚠️ 不适用于表盘链 | 表盘链入口是 `app/lua/main.lua`（band 系推成 `main_theme1.lua`）；但**跑 Hello World 根本不需要进这条链** |
| 用 `FangAiden/LuaDevTemplate` + Run Task | ❌ 本机不可用 | 模板 6 个任务全是 `.ps1`，本机无 `pwsh`；无 EasyFace；GitHub 直连不通（见 pit-132） |
| 输出看 Debug Console | ⚠️ 那是 AIoT IDE 的说法 | CLI 路线下 stdout 直接回显，比 Debug Console 更直接 |
| 首次「全新部署」/ 之后「热重载」 | — | 仅表盘链适用；纯脚本验证无需部署动作，改完重跑 `lua` 即可 |

## 镜像能力对照（本机实测）

| 镜像 | `/bin/lua` | 备注 |
|---|---|---|
| `vela-miwear-watch-5.0` | ✅ Lua 5.4.0 | 同目录还有 `qjs`（QuickJS）、`iwasm`（WASM） |
| `vela-pre-4.0` | ❌ 没有 | 三台实例全部无输出 |

结论：**Lua 能力是镜像级的，与机型皮肤无关**。`evc-band10lua-1`（band10 皮肤 + miwear 镜像，已建好未启动）同理具备，只是当前拿不到起机票。

## 这次绕的弯路（已入索引 pit-20261109-139）

1. 先用 `nm nuttx | grep lua_main` 判断「固件里没有 lua 入口」→ **符号名不可靠，`/bin` 才是判据**。
2. 顺着「必须做表盘包」的思路，去查 `watchface_list.json` / `watchface.db`（UnQLite）/ `market/` 空目录 / `builtin.off` 遗留状态 → 全是表盘链的问题，与跑一行脚本无关。
3. 表盘链本身在 S4 上走不通：`/watchface` 只读（errno 13），`market/` 为空无基线包，S4 的 Lua 是 corona 指针框架（图像图集驱动），与 band 系 `app_main` 不是一个体系（pit-136）。

## 正确的判定顺序（下次照这个走）

```bash
# 1. 判镜像能力（3 秒）
adb -s <serial> shell "lua -v"

# 2. 有版本号 → 直接跑，别碰表盘链
adb push hello.lua /tmp/ && adb -s <serial> shell "lua /tmp/hello.lua"

# 3. 只有需要「真表盘」时才进入 EasyFace + watchface.db 注册链
```

`/tmp` 是 tmpfs，重启即失——够用于验证；要持久化放 `/data/`。

## 边界

- 本轮**未启动任何新模拟器**、**未改动任何 AVD 配置**、**未操作 `evc-xiaomi_band-buddy-1`**。
- 复用已在跑的常驻看台实例 `evc-s4-1`（只读探测 + 往 `/tmp` 写一个 124 字节脚本）。
- 曾为拿 band 系机器排过 `T-000059`，发现全局串行被另一会话 `T-000057`（同为 Lua 表盘 PoC）独占后**已归还**，未抢占。
