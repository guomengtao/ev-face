# 小米手环 10 Pro 表盘项目：Hello World 全链路打通方案

> 目标：跑通「写代码 → 构建 → 装到手环 10 Pro → 屏幕上显示 Hello World」这条链路，先不追求好看，只追求**闭环**。
> 环境实测日期：2026-09-23，macOS arm64 / Node v22.22.0 / npm 10.9.4 / aiot-toolkit 2.0.5。

---

## 0. 结论先行（TL;DR）

| 事项 | 结论 |
| --- | --- |
| 当前仓库 `ev-face` 是什么 | 已经是一个 **Xiaomi Vela JS 快应用（腕上应用）** 工程，`deviceTypeList: ["watch"]`，非严格意义上的「系统表盘」 |
| 能否构建 | ✅ 已实测：`npm install` + `npm run build` 成功，产出 `dist/com.application.watch.demo.debug.1.0.0.rpk` |
| Hello World 代码改动 | 极小：只改 `src/pages/index/index.ux`，删掉多余路由即可（本文第 4 节贴了完整代码） |
| 官方真机调试是否支持手环 10 Pro | ⚠️ 不确定/大概率不支持。官方文档明确写着：真机调试目前**只支持 Xiaomi Watch S4**，且需联系小米对接 |
| 真机安装可行路径 | 走**社区链路**：小米运动健康 App 开启开发者模式 + 第三方安装工具（如米坛 BandBBS「表盘自定义工具」）蓝牙推送 |
| 真正的「表盘」 vs 「腕上应用」 | 是两个东西，务必先分清，否则后面会走弯路（见第 2 节） |

---

## 1. 名词先对齐（很重要）

在小米穿戴生态里，「表盘」这个词至少指 4 种东西，容易混淆：

1. **相册表盘 / 自定义壁纸**
   用户在「小米运动健康」App 里选一张照片生成表盘。**零代码**，不是开发行为。
   → 不满足我们的需求。

2. **Vela JS 快应用（.rpk）＝ 腕上应用**
   小米官方开放的开发方式，`AIoT-IDE / aiot-toolkit` 构建，产物 `.rpk`。
   在手环上表现为一个**可以被点开的应用**（要在应用列表里进入），**它不会替代熄屏前的默认表盘**。
   → 本仓库当前形态，官方工具链完整，最容易先跑通。

3. **Lua 表盘（.face）＝ 真·系统表盘**
   Vela 5.0 虚拟机里的原生表盘格式，装上去后就是手环的**主界面表盘**。
   官方文档基本没有，主要靠社区逆向（米坛 BandBBS 有 Lua 表盘开发教程，用 `vela-miwear-watch-5.0` 镜像 + 表盘制作工具生成 `.face`）。
   → 这才是「真表盘」，但门槛和风险都高。

4. **照片/视频表盘投屏类第三方 App**
   与本项目无关。

**建议策略：先 2 后 3。**
理由：本仓库已经是 (2)，工具链今天就能跑通并出包；而 (3) 依赖社区工具链 + 机型白名单，一旦卡住会消耗大量时间。先把「我写的代码能进手环」这条链路证明一次，再决定是否升级到真表盘。

> 补充：本仓库远期目标是课程表同步（Ev 课程表同步器），手环侧无论最终是 (2) 还是 (3)，
> `interconnect` 取数、权限边界、渲染这几件事是共通的，先打通 Hello World 不浪费工作量。

---

## 2. 手环 10 Pro 关键参数（写代码要用）

| 参数 | 值 | 用途 |
| --- | --- | --- |
| 屏幕 | 1.74″ AMOLED，矩形 | 布局按**横向矩形**设计，不是圆形表盘 |
| 分辨率 | **480 × 336** px | `designWidth: device-width`，宽 480 高 336 |
| 刷新率 | 60Hz | — |
| 系统界面 | HyperOS / Vela 系 | 决定能装的包格式要在实测中确认 |

⚠️ 注意：`config-watch.json` 里的 `designWidth: device-width` 表示**按物理像素布局**，不做 750 设计稿缩放。Hello World 阶段建议保持现状，直接写 px。

---

## 3. 环境与构建（已实测通过）

### 3.1 前置依赖

```bash
node -v   # v22.22.0 ✅（aiot-toolkit 2.0.5 在 Node 22 下可用，无需切 Node 16）
npm -v    # 10.9.4
```

如果后续 Mockhost/模拟器环节报 OpenSSL（`error:0308010C` 类）或 node-gyp 编译错误，再考虑降级到 Node 18 或加 `NODE_OPTIONS=--openssl-legacy-provider`，**目前不需要**。

### 3.2 安装依赖

```bash
cd /Users/Banner/Documents/guomengtao/tom/ev-face/ev-face
npm install --registry=https://registry.npmmirror.com --no-audit --no-fund
```

实测结果：`added 717 packages in 2m`。若默认 npm 源慢，用上面的镜像源。

### 3.3 构建

```bash
npm run build
```

实测产物：

```
🔷 Project build and generate files：
   /Users/Banner/Documents/guomengtao/tom/ev-face/.temp_ev-face/dist/com.application.watch.demo.debug.1.0.0.rpk
✅ build success: 750ms
```

⚠️ **坑点 1：产物最终落盘路径**
构建日志打印的路径是 `ev-face/.temp_ev-face/dist/`（在**上一级目录**），但工具链最后一步 `Migrate temporary project` 会把它迁移回仓库内，**实际取包位置是**：

```
ev-face/dist/com.application.watch.demo.debug.1.0.0.rpk
```

别照着日志里的临时路径去找。

⚠️ **坑点 2：rpk 文件名带 `.debug`**
`aiot build`（development 模式）产出的包名为 `...debug.1.0.0.rpk`，是**调试签名包**（用的是工具自带 `node_modules/@aiot-toolkit/aiotpack/.../signature/pem/private.pem`）。
真机安装通常需要正式包或重新签名：

```bash
npm run release          # release 模式构建
npx aiot resign          # 用自有证书重签 dist 目录 → dist/rpk
```

---

## 4. Hello World 最小改造

### 4.1 页面 `src/pages/index/index.ux`

目标：进应用就是满屏黑底、居中白字 Hello World，**不要**按钮、不要跳转、不要 i18n 依赖（i18n 缺失会导致渲染为空）。

```ux
<template>
  <div class="face">
    <text class="hello">Hello World</text>
    <text class="hint">480 x 336</text>
  </div>
</template>

<script>
  export default {
    private: {},
    onShow() {
      console.log('hello world page shown')
    }
  }
</script>

<style>
  .face {
    width: 100%;
    height: 100%;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background-color: #000000;
  }

  .hello {
    font-size: 40px;
    color: #ffffff;
    text-align: center;
  }

  .hint {
    margin-top: 8px;
    font-size: 18px;
    color: #7a7a7a;
    text-align: center;
  }
</style>
```

要点：
- `.face` 必须显式写 `width: 100%; height: 100%`，否则背景撑不满。
- 分辨率不确定时先显示 `480 x 336` 参考标签，方便用真机照片反查实际可用画布。
- 不引入 `@system.router`，少一个权限声明少一个坑。

### 4.2 精简 `src/manifest.json`

去掉 detail 页与 router 里未使用的声明，减少出错面：

```json
{
  "package": "com.ev.face.helloworld",
  "name": "ev-face-helloworld",
  "versionName": "1.0.0",
  "versionCode": 1,
  "minPlatformVersion": 1000,
  "icon": "/common/logo.png",
  "deviceTypeList": ["watch"],
  "features": [{ "name": "system.router" }],
  "config": { "logLevel": "log", "designWidth": "device-width" },
  "router": {
    "entry": "pages/index",
    "pages": {
      "pages/index": { "component": "index" }
    }
  }
}
```

⚠️ **坑点 3：`versionCode` 必须递增**
同一包名下，安装/覆盖时如果 `versionCode` 没变大，多数安装器会静默失败（无 Toast、无报错）。第一次迭代直接改成 2、3。

⚠️ **坑点 4：包名即身份**
`package` 决定了在手环上的应用唯一标识，卸载时要用它改名/覆盖时也要同包名，**换包名就等于换一个应用**。建议尽早定死：`com.ev.face.*`。

### 4.3 `app.ux`

保持原样即可，可以用它验证「应用是否被创建」：

```ux
<script>
  export default {
    onCreate() {
      console.log('app created')
    },
    onDestroy() {
      console.log('app destroyed')
    }
  }
</script>
```

### 4.4 `src/pages/detail/`

Hello World 阶段可直接删除（连带 manifest 中的 `pages/detail` 一并删掉）。

---

## 5. 模拟器预览（可选，但推荐先做）

真机麻烦，先用模拟器把代码正确性跑一遍：

```bash
npx aiot createVVD        # 创建 Xiaomi Vela 虚拟设备（首次会拉镜像，可能几百 MB～数 GB）
npx aiot getPlatforms     # 查看虚拟设备平台
npx aiot start            # 启动并运行当前项目
npx aiot getConnectedDevices
```

可提供多套镜像（文档提及 `vela-miwear-watch-5.0`、`vela-miwear-watch-4.0` 等），**创建时应选 5.0 且带 `miwear` 的镜像**（不带 miwear 的镜像缺 Lua/穿戴运行时，后续做真表盘时会用到）。

如果 `aiot start` 起不来（常见于公司网络/代理拉不下镜像），不阻塞：**直接跳到真机验证**，Vela 布局很简单，跑一次 build 不报错基本能装。

---

## 6. 真机安装测试（重点）

按推荐顺序尝试。每一步都要记录结果，失败就换下一条。

### 路径 A（推荐，社区成熟做法）

1. 手机安装**最新版「小米运动健康」**，登录并绑定手环 10 Pro，确认蓝牙正常。
2. 开启开发者模式：
   `小米运动健康 → 我的 → 关于` → **连续多次点击 App 版本号/图标**，直到弹出「已开启开发者模式」。
3. 获取手环安装凭据：
   App 内 `我的 → 关于（开发者入口）→ 第三方应用/设备信息`，读取 **设备密钥 / 签名信息**（不同版本菜单名字不同，`米坛`系工具通常引导你完成这一步）。
4. 安装第三方工具（安卓更方便，iOS 受限较多）：**米坛社区 BandBBS「表盘自定义工具」**。
5. 把 `dist/com.application.watch.demo.debug.1.0.0.rpk`（或用 `npm run release` 出的正式包）传到手机。
6. 在工具里选择「安装第三方应用 / 安装 rpk」，选中文件，走蓝牙推送。安装成功手环会有 Toast。
7. 手环端：进入应用列表/负一屏，找到对应应用打开 → 应看到 Hello World。

> iOS 用户：社区方案对 iOS 支持较弱（微信/论坛里「iOS 终于可以给小米手环换第三方表盘了」是较新的第三方工具能力）。
> 若卡住，最省事的办法是借一台安卓机走一遍。

### 路径 B（官方渠道）

- 官方`AIoT-IDE 真机调试`文档明写：**目前真机调试只支持 Xiaomi Watch S4**，需要测试版小米运动健康 + 特定 OTA 包 + 联系小米对接（文档里留了对接邮箱）。
- 该路径**没有能在手环 10 Pro 上自助开通的入口**，短期内不建议作为主路径，可作为长期备案。

### 路径 C（真·系统表盘，进阶）

若确认要让 Hello World 出现在**主屏表盘**而不是应用列表里，则需要 Lua 表盘路线：
1. 准备 `vela-miwear-watch-5.0`（带 miwear）虚拟机镜像。
2. 用表盘制作工具以小米手环相近形状/分辨率（480×336 矩形）建工程，生成 `.face`。
3. 通过 Alpha 迭代次的工具推送 `.face`。
4. **风险**：这是社区逆向产物，机型白名单和固件版本强相关；真机上能否点亮，只有在 10 Pro 实测才知道。**建议放在 Hello World(rpk) 跑通之后。**

### 验证 Checklist

- [ ] `npm run build` 无报错，`ev-face/dist/*.rpk` 生成
- [ ] 版本号 `versionCode` 比上一次大
- [ ] 手环与 App 蓝牙在线
- [ ] App 开发者模式已开启
- [ ] rpk 推送成功且有 Toast
- [ ] 手环应用列表能看到应用图标（manifest 的 `icon` 生效）
- [ ] 打开后满屏黑底、居中显示 Hello World
- [ ] 记下真实可视区域（用横向/纵向参考线验证是否被状态条遮挡）

---

## 7. 常见故障排查

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 文本什么都不显示 | 依赖 `$t()` 而 i18n 缺 key；或根节点没有宽高 | 去掉 `$t`，直接写字符串；根节点加 `width/height: 100%` |
| 安装无反应/无 Toast | `versionCode` 没递增；包名冲突 | 递增 `versionCode` |
| 安装失败提示签名问题 | 用了工具自带 debug 签名 | `npm run release` 或 `npx aiot resign` |
| 找不到 rpk 文件 | 只看日志里的 `.temp_ev-face` 路径 | 实际在 `ev-face/dist/` |
| 模拟器起不来 | 镜像下载失败/网络代理 | 跳过，直接真机；或换网络重试 `npx aiot initEmulatorEnv` |
| 手环应用列表找不到 | 部分安装器只装不注册桌面入口 | 在 App 的设备管理/小程序列表里唤起，或重启手环 |
| 显示被裁切/偏移 | 10 Pro 是宽矩形，安全区不确定 | 加临时参考线：`<div class="debug-line" style="width:100%;height:1px;background-color:#f00"/>` |

---

## 8. 下一步路线图

1. **Step 1（本次）**：Hello World rpk 打通 → 完成标志：手环上肉眼可见 Hello World。
2. **Step 2**：确定最终形态。问自己一个问题：**课程表是要当「主屏表盘」还是「腕上小程序」？**
   - 后者 → 继续走 rpk（快应用），成本低、迭代快、今天就能做，但用户要进应用看。
   - 前者 → 转 Lua 表盘或研究 Injection 方案，成本高，且面临机型/固件风险。
3. **Step 3**：接入数据的 bridges（沿用已有 `interconnect` 权限模型：`schedule` 默认读+可写、`pinned`/`auth` 受控），把假数据换成真实课表。
4. **Step 4**：做像素级布局：针对 480×336 的矩形画布设计时间/课程/钉首页的排布。
5. **Step 5**：最后才是美化（字体、模板、字号切换）——不要在这一步之前花时间。

---

## 9. 风险与免责

- 上述编号为 A/C 的社区安装路径依赖第三方工具，**存在固件版本不兼容、安装失败甚至需要重连/重启设备的可能**，请自行承担风险。
- 尽量保留一条「恢复路径」：官方 App 重置/换回默认表盘的方式先确认好，再动手安装。
- 涉及正式分发（给其他人安装）时必须走小米官方签名与合规流程，社区方式是个人调试手段。

---

## 附录：今日已验证的命令记录

```bash
cd /Users/Banner/Documents/guomengtao/tom/ev-face/ev-face
npm install --registry=https://registry.npmmirror.com --no-audit --no-fund   # 717 packages, 2m
npm run build
# ✅ Project build and generate files: .../dist/com.application.watch.demo.debug.1.0.0.rpk
# ✅ build success: 750ms
# 实际产物: ev-face/dist/com.application.watch.demo.debug.1.0.0.rpk
npx aiot --help   # build / release / start / resign / createVVD / getConnectedDevices ...
```
