# 课程表 Lua 表盘 · 最小核心 PoC（S0-P0）

> 2026-11-09 21:50 +0800 · 归属 `docs/课程表真表盘-开发方案.md` v5 · 单号 `evtask-X-none-261109-xdvbka`
> 定位：**准备产物**，不是成品表盘。本轮只落源码与配置，**未启动任何模拟器实例、未创建 AVD、未打包、未安装、未碰 `evc-xiaomi_band-buddy-1`**。

## 一句话：为什么这是「最通用、最简单、最核心」

| 维度 | 本 PoC 的做法 | 刻意不做的（都是兼容性风险源） |
|---|---|---|
| 时间 | `dataman.subscribe("timeHour"/"timeMinute")` → `Label:set{text=...}`，纯文本 | 数字图集、指针、动画、自定义字体文件 |
| 课程行 | 第二个 `Label`，直接用订阅到的小时/分钟做整数算术 | 图片切图、跑马灯组件、曲线标签、进度条 |
| 数据 | 文件内嵌 4 节示例课表常量 | 快应用 storage、共享区、Var 组件、BLE、AstroBox |
| 交互 | 无 | 点击事件、触摸坐标、传感器、GPS |
| 资源 | 只有 `main.lua` + 一个 JSON 配置 | `images/`、`images_aod/`、`*.bin` 图集 |

只依赖 `lvgl.Object` / `lvgl.Label` / `dataman.subscribe` 三个**已在社区逆向文档与开源模板中实读核实**的 API；表盘引擎只要能跑 Lua，理论上就能跑这段。`9 / 10 / 10 Pro` 三机型共用同一份 `main.lua`，坐标用 `HOR_RES()/VER_RES()` + 居中偏移，不写死分辨率。

## 资料资产库（本轮逐条核实）

| 类别 | 名称 | 地址 | 核实要点 |
|---|---|---|---|
| 官方文档 | 小米 Vela `iot.mi.com` | https://iot.mi.com/vela/quickapp/zh/guide/framework/ | 只面向 **JS 快应用**；**无 Lua 表盘 API 手册与 Demo**（Tom 判断属实） |
| 社区逆向文档 | `FangAiden/Vela_Application_Documentation` → `docs-lua/index.md` | https://github.com/FangAiden/Vela_Application_Documentation | 「Lua 应用概览」分 lvgl / dataman / topic / activity / animengine / 标准库；米坛 Skill v2.0 引入 70 个 Lua 文档（18 控件、30+ dataman 键、47 个 uORB 主题） |
| 关键 API | `docs-lua/dataman/overview.md` | 同上仓库 `docs-lua/dataman/overview.md` | `dataman.subscribe(key, obj, cb)`；`value // 256`；INT_MAX 无效；已知键 `timeHour`/`timeMinute`/`dateWeek`/`healthStepCount` 等 |
| 示例库 | `m0tral/MiWatchLuaWatchfaces` | https://github.com/m0tral/MiWatchLuaWatchfaces | 支持 Mi Band 9/10/11、8Pro/9Pro/10Pro、Redmi Watch 4/6、Watch S3/S4/S5；`DigitalTime` 用 `dataman.subscribe` + 数字图片，本 PoC 改成 Label 文本以去掉图片依赖；NuttX + LVGL，EasyFace 打包 |
| 最小示例 | `MiBand8Pro/DigitalTime/app/lua/{main,root,image}.lua` | 同上 | `root.lua` 提供 `createRoot()`；`main.lua` 的 `timeHourHigh/Low` 等键与 `// 256` 用法 |
| 开发模板 | `FangAiden/LuaDevTemplate` | https://github.com/FangAiden/LuaDevTemplate | `watchface/fprj/app/lua/main.lua` 为入口；`watchface.config.json` 是唯一配置；VSCode 任务：生成表盘ID / 全新部署 / 热重载代码 / 构建表盘二进制 / 去除模拟限制；产物 `bin/*.face` |
| 进阶参考 | CPUload Watchface（9Pro CPU 折线图） | https://www.bandbbs.cn/resources/6472 · https://github.com/Ziyimiao5054/Xiaomi-Smart-Band-9Pro-Lua-Watchface-CPUload | Vela Lua 实时折线图、数据可视化 |
| 进阶参考 | Monika（互动表盘，GPL v3） | https://github.com/sf-yuzifu/Monika · https://gitee.com/sf-yuzifu/Monika | 完整机型分辨率表：band9 192×490、band10/11 212×520、8Pro/9Pro/10Pro 336×480；`subscriptions.lua` 订阅时间/日期/步数/心率；Python 构建脚本 + EasyFace 4.23；**8Pro 早期固件无中文字体，需切图** |
| 工具 | EasyFace | https://github.com/m0tral/EasyFace | 社区表盘打包（`.fprj` → `.face`）；Var 接入文档指定编辑器 |
| 教程 | 《小米手环9Pro Vela系统开发指南》 | https://www.mugyu.cc/article/小米手环9pro-vela系统开发指南 | AIoT IDE + Lua(sumneko) + ADB Files 插件；`vela-miwear-watch-5.0`（必须带 miwear）；真机 `io` 可读 `/tmp/`，不可读其他快应用路径 |

## 本机就绪度实测（2026-11-09 21:47 +0800）

| 项 | 状态 | 实测 |
|---|---|---|
| AIoT IDE | ✅ | `/Applications/AIoT IDE.app` 已装；扩展有 `vela.aiot-*` 系列 |
| `vela-miwear-watch-5.0` 镜像 | ✅ | `~/.vela/sdk/system-images/vela-miwear-watch-5.0/` 已解压（nuttx + vela_system.bin + vela_data.bin，约 2.2 GB） |
| `lua` / `luac` | ✅ | Homebrew Lua 5.5.1，可做 `luac -p` 语法校验（**不等于**表盘运行时版本） |
| `adb` | ✅ | `/opt/homebrew/bin/adb` + `~/.vela/sdk/tools/adb` |
| Python 3 | ✅ | 3.13.12（Monika 构建脚本可用） |
| Lua(sumneko) / ADB Files 插件 | ❌ **缺** | `~/.aiot-ide/extensions` 内无 |
| PowerShell | ❌ **缺** | `pwsh` / `powershell` 都没有 → **模板 6 个 VSCode 任务全是 `.ps1`，Mac 上直接跑会失败** |
| EasyFace | ❌ **缺** | 本机无 app / 编译器 |
| GitHub 直连 | ❌ **不通** | `git clone` 与 `curl` 到 github.com / raw.githubusercontent.com 均超时；本轮资料经代理抓取核对，本机尚未落地源码 |
| 现有 AVD | ⚠️ | `evc-band10-1` / `evc-band9pro-1` 用的是 `vela-pre-4.0`（**无 Lua 运行时**），需另建 miwear 镜像 AVD；本轮**未动任何 AVD** |

## 怎么试（下一轮执行，本轮只准备）

1. **补件**：AIoT IDE 扩展市场装 `Lua`(sumneko) 与 `ADB Files`；联网环境拉 `FangAiden/LuaDevTemplate`（本机直连 GitHub 不通，需代理/换网/手工下载 zip）。
2. **绕过 PowerShell**：三选一 —— ① `brew install powershell` 后原样用模板任务；② 把 `scripts/*.ps1` 的 adb 推送逻辑改写成 sh；③ 手工 `adb push` 到 `/data/app/watchface/market/<watchfaceId>/lua/` 并用 EasyFace 打包。
3. **换 ID**：`watchface.config.json` 里的 `watchfaceId` 是模板默认值，**必须先用「生成表盘ID」换掉**，否则会覆盖已有表盘。`resourceBin.input` 指向的 `preview.png` 需补一张，或首次构建前先不用 `resourceBin`。
4. **建 miwear AVD**：镜像选 `vela-miwear-watch-5.0`、形状按机型；**只用默认实例体系，绝不操作 `evc-xiaomi_band-buddy-1`**。
5. **放代码**：把本目录 `watchface/fprj/app/lua/main.lua` 拷进模板同名路径（真机上 `main.lua` 即用户代码；模板虚拟机会自动注入重载器）。
6. **跑**：Run Task「去除模拟限制」→「全新部署」→ 改代码用「热重载代码」→ 验收通过再「构建表盘二进制」出 `.face`。
7. **语法自检（本轮已做）**：`luac -p watchface/fprj/app/lua/main.lua`。

## 看什么现象算通过

- [ ] 主屏出现 `HH:MM`，且与系统时间一致、跨分钟自动变化（证明 `dataman` 订阅 + Label 重绘链路通）
- [ ] 第二行在 4 节示例课表的时间区间内显示「上课中/下节 + 课名 + 剩余 N 分钟」，数值逐分钟递减（证明**剩余分钟是真算术，不需要预计算查表**）
- [ ] 中文课名正常显示，不是方块/空白（若方块：记录机型与固件，按 Monika 经验改切图或换内置中文字体）
- [ ] 三机型分别记录：分辨率下两行文字不重叠、不越安全区
- [ ] 出包：`.face` 能被工具识别并安装

> 只要第 1、2 条通过，就说明「抬腕即见课程剩余分钟」的**核心渲染与算术**用最通用的方式跑通了；数据从哪来是下一层问题，不会反过来推翻这一层。

## 分三步走，别一次全上

| 步 | 内容 | 依赖 |
|---|---|---|
| **P0（本目录）** | 纯文本数字时间 + 内嵌示例课表的剩余分钟；零外部依赖 | 仅 AIoT IDE + miwear 镜像 |
| **P1** | 生成器把 `export` 课表 JSON 转成 `COURSES` 常量（含中文星期 → `dateWeek` 键验证），改课后重跑生成 | `class-schedule/docs/同步器对接协议文档.md` |
| **P2** | 接共享区联动（改课不重推表盘包） | Var 组件机制 / 自研写入方，**S0 PoC 通过才立项** |

## 明确边界

- 不读 `@system.storage`、不读其他快应用目录、不改 `class-schedule/src/**`、不产出 `.rpk`。
- 本工程**没有**接入 Var 组件、没有授权依赖、没有私有数据契约。
- 不建任何定时任务；所有刷新由显式命令触发。
- 真机/模拟器截图给 Tom 看时**必须带机身外壳**。
