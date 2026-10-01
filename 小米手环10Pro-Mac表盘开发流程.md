# 小米手环 10 Pro 表盘开发：Mac 电脑完整流程

> **核心结论**：做表盘，请坚持 **Mi-Create（虚拟机中）+ WatchfacePackToolMi8（虚拟机中）+ AstroBox** 这条路线。
> 环境：macOS arm64 / 小米手环 10 Pro
> 最后更新：2026-09-23

---

## 0. 两种技术路线对比（先看清，不走弯路）

做表盘之前，必须先理解两条完全不同的技术路线，否则会用错工具、产出错误的产物格式。

| 维度 | ① Vela JS 快应用（腕上应用） | ② 表盘（真·系统表盘） |
| --- | --- | --- |
| **产物格式** | `.rpk` | `.bin` |
| **在手环上的表现** | 应用列表里点开的一个独立 App | 手环主屏，替代默认表盘 |
| **输入源** | aiot-toolkit / AIoT-IDE 工程 | `wfDef.json` + 图片素材 |
| **开发工具** | AIoT-IDE / aiot-toolkit | Mi-Create（或 EasyFace）做 UI 设计 |
| **打包工具** | AIoT-IDE 内置 | WatchfacePackToolMi8（圈内俗称 Mi8WfBinTool） |
| **官方支持度** | 官方文档 + 工具链 | 基本无官方文档，靠社区逆向 |
| **本仓库 `ev-face`** | ✅ 当前就是快应用工程 | 需要另起工程 |

---

## 1. 为什么 AIoT-IDE + Mi8WfBinTool 这个组合行不通？

很多人会自然地想到：用小米官方的 AIoT-IDE 写代码，然后用社区工具 Mi8WfBinTool 打包安装——这是走不通的。

### 原因一：AIoT-IDE 的产物是 `.rpk`，不是 `.bin`

- AIoT-IDE 是小米官方用于开发 **Vela JS 快应用** 的 IDE。
- 它最终打包生成的是 `.rpk` 文件（如 `dist/com.application.watch.demo.debug.1.0.0.rpk`）。
- `.rpk` 是给"快应用"（App）用的格式，**不是给"表盘"用的**。

### 原因二：Mi8WfBinTool 只处理 `wfDef.json` + 图片 → `.bin`

- Mi8WfBinTool（正式名称：**WatchfacePackToolMi8**）是把表盘素材（`wfDef.json` + PNG 图片）打包成 `.bin` 的工具。
- 它**无法直接处理** AIoT-IDE 生成的 `.rpk` 工程文件。

### 一句话总结

> AIoT-IDE 做的是"快应用"（`.rpk`），WatchfacePackToolMi8 打包的是"表盘"（`.bin`），两者不在同一个频道上。

```
错误路线（不可行）：
  AIoT-IDE 写代码 → 产出 .rpk → Mi8WfBinTool 打包 ❌ 格式不兼容

正确路线（可行）：
  Mi-Create 设计 → wfDef.json + 图片 → WatchfacePackToolMi8 打包 → .bin ✅
```

---

## 2. 正确的表盘开发组合：Mi-Create + WatchfacePackToolMi8

要做 **表盘**（真·系统表盘），在 Mac 上可行的组合是：

```
Mi-Create（虚拟机中做 UI 设计）+ WatchfacePackToolMi8（虚拟机中打包）+ AstroBox（手机端安装）
```

| 工具 | 用途 | 运行环境 | 说明 |
| --- | --- | --- | --- |
| **Mi-Create** | 设计表盘界面，导出素材 | Windows 虚拟机（Parallels / UTM / VMware） | 社区表盘 UI 设计工具 |
| **WatchfacePackToolMi8**（圈内俗称 Mi8WfBinTool） | 把 `wfDef.json` + 图片打包成 `.bin` | **仅 Windows**，依赖 JDK 8 | 作者 GiveMeFive。支持手环 8/11 等 Vela 胶囊屏 |
| **AstroBox** | 蓝牙推送 `.bin` 到手环 | Android 手机 | 也可用米坛"表盘自定义工具" |

---

## 3. Mi8WfBinTool（WatchfacePackToolMi8）工具详情

### 正式名称与来源

- **正式名称**：WatchfacePackToolMi8
- **圈内俗称**：Mi8WfBinTool
- **作者**：GiveMeFive
- **下载入口**：https://www.bandbbs.cn/threads/6819/（需要米坛账号登录才能下载附件）
- **帖子标题**：【0522v1.4】小米手环8PC端表盘打包工具 支持可编辑，指针表盘 & JS表盘打包

### 功能

把 `wfDef.json` + PNG 图片素材打包成手环能识别的 `.bin` 表盘文件。

### 帖子内附件资源

| 附件 | 大小 | 说明 |
| --- | --- | --- |
| `打包工具v1.4.zip` | 3.3 MB | **主程序**，`WatchfacePackTool.exe`，把素材打包成 `.bin` |
| `示例表盘2解包.zip` | 2.3 MB | `wfDef.json` 模板 + `images/` / `images_aod/` 素材目录，学习结构参考 |
| `示例表盘2.zip` | 23.4 MB | 完整示例表盘工程，含全套素材，可直接打包测试 |
| `0514v1.2优化可编辑表盘打包.zip` | 1.6 MB | 可编辑表盘打包优化版 |
| `使用教程.zip` | 2.3 KB | 打包工具使用教程文档 |

### 重要限制

1. **依赖 Java 1.8（JDK 8）**——必须安装 JDK 8 并配置 `JAVA_HOME`，在 cmd 执行 `java -jar` 正常才可以运行
2. **仅 Windows**——Mac 原生无法直接运行，需要用 Parallels / VMware / UTM 虚拟机。Wine 可以尝试但不稳定
3. **只打包，不带可视化预览**——先用 Mi-Create 设计 UI，导出素材和 JSON，再用这个工具编译成 `.bin`
4. **输出文件名固定为** `wf_pack.bin`——直接给 AstroBox / BandBurg 侧载到手环

### 配套工具：米环表盘 BIN 档名称、ID 编辑工具

> 米坛首发 | 版本 V1.0.0 | 作者 yitomlai | 提供简体和繁体版本

本工具可快速修改表盘 BIN 档的**名称**与 **ID**，适合需要用 Notify for Xiaomi 安装表盘的使用者，可有效避免表盘 ID 冲突。

**下载地址**：https://www.bandbbs.cn/resources/5800/

**两个版本**：

| 版本 | 运行方式 | 适用平台 |
| --- | --- | --- |
| `exe` 可执行文件 | 下载后在 Windows 环境中直接执行 | Windows（含虚拟机） |
| `html` 网页文件 | 下载后浏览器直接打开即可 | **全平台，Mac 可用** |

**使用方式**：

1. 打开程序（exe 双击运行，或 html 用浏览器打开）
2. 左上角/上方**汇入** BIN 档案
3. 修改表盘名称或 ID
4. **汇出**保存

**注意事项**：

- ❗ 汇入的 BIN 档必须为正常可安装格式，否则无法成功载入
- ⚠️ 表盘 ID 为 **9 位数字**
- ⚠️ JS 小程序表盘建议使用 **26626** 开头，再搭配任意 4 位数字（如 `266260001`）

---

## 4. Mac 上完整开发流程

### 4.1 环境准备

#### 第一步：安装 Windows 虚拟机

在 Mac 上安装一个 Windows 虚拟机，推荐以下方案之一：

- **Parallels Desktop**（付费，体验最好）
- **VMware Fusion**（个人免费）
- **UTM**（完全免费，开源，Apple Silicon 原生）

#### 第二步：在虚拟机中安装 JDK 8

WatchfacePackToolMi8 依赖 Java 1.8：

1. 从 https://adoptium.net/ 或 Oracle 下载 JDK 8
2. 安装并配置 `JAVA_HOME` 环境变量
3. 在 cmd 中验证：

```
java -version
javac -version
```

#### 第三步：在虚拟机中安装 Mi-Create

Mi-Create 是社区表盘 UI 设计工具：

1. 在米坛 BandBBS（https://www.bandbbs.cn）搜索"Mi-Create 表盘"
2. 下载后在 Windows 虚拟机中安装
3. 用途：
   - 可视化拖拽设计表盘界面
   - 导出图片素材（背景、指针、图标等）
   - 生成 `wfDef.json` 模板

#### 第四步：在虚拟机中安装 WatchfacePackToolMi8

1. 打开 https://www.bandbbs.cn/threads/6819/（需登录米坛账号）
2. 下载 `WatchfacePackTool.zip`
3. 解压到工作目录，如 `C:\tools\WatchfacePackTool\`
4. 主程序为 `WatchfacePackTool.exe`
5. 双击运行，或通过 cmd 用 `java -jar` 启动

### 4.2 开发流程图

```
┌─────────────────────────────────────────────────────────────────┐
│                          Mac (macOS)                             │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   Windows 虚拟机                           │   │
│  │                                                           │   │
│  │  ┌──────────────────────┐    ┌────────────────────────┐  │   │
│  │  │     Mi-Create         │    │  WatchfacePackToolMi8  │  │   │
│  │  │                      │    │                        │  │   │
│  │  │  1. 设计表盘 UI       │    │  3. 加载 wfDef.json    │  │   │
│  │  │  2. 导出素材 ────────┼───▶│  4. 添加 images/       │  │   │
│  │  │     + wfDef.json     │    │  5. 打包 → wf_pack.bin  │  │   │
│  │  │                      │    │                        │  │   │
│  │  └──────────────────────┘    └───────────┬────────────┘  │   │
│  └───────────────────────────────────────────┼──────────────┘   │
│                                               │                  │
│                          共享文件夹 / 文件传输                    │
└───────────────────────────────────────────────┼──────────────────┘
                                                │
                                                ▼
                        ┌───────────────────────────────┐
                        │       Android 手机             │
                        │  ┌─────────────────────────┐  │
                        │  │  AstroBox / BandBurg     │  │
                        │  │  • 蓝牙推送 .bin 到手环   │  │
                        │  └─────────────────────────┘  │
                        └───────────────┬───────────────┘
                                        │ 蓝牙
                                        ▼
                        ┌───────────────────────────────┐
                        │    小米手环 10 Pro             │
                        │    • 显示你的自定义表盘         │
                        └───────────────────────────────┘
```

### 4.3 详细步骤

#### Step 1：在 Mi-Create 中设计表盘

1. 打开 Mi-Create，新建工程，选择手环型号为 **小米手环 10 Pro**（或 Vela 胶囊屏机型）
2. 设计界面：
   - 设置背景图片
   - 添加时间、日期、步数、心率等组件
   - 调整布局、位置、字体、颜色
3. 导出素材：
   - `wfDef.json`——表盘配置文件
   - `images/`——主屏图片素材（PNG）
   - `images_aod/`——息屏显示（AOD）图片素材（PNG）

#### Step 2：工程目录结构

打包前，你的工程应如下组织：

```
my-watchface/
├── wfDef.json          # 表盘定义文件（布局、组件、尺寸等）
├── images/             # 主屏素材
│   ├── bg.png
│   ├── hour_hand.png
│   ├── minute_hand.png
│   └── ...
└── images_aod/         # 息屏显示素材
    ├── bg_aod.png
    └── ...
```

#### Step 3：用 WatchfacePackToolMi8 打包

在 Windows 虚拟机中：

1. 打开 `WatchfacePackTool.exe`
2. 加载 `wfDef.json`
3. 指定 `images/` 和 `images_aod/` 目录
4. 点击"打包"——工具生成 `wf_pack.bin`

如果工具支持命令行：

```
cd C:\tools\WatchfacePackTool
java -jar WatchfacePackTool.jar -i wfDef.json -o wf_pack.bin
```

#### Step 4：修改 BIN 表盘名称与 ID（可选）

如需修改表盘名称或 ID 防止冲突，使用**米环表盘 BIN 档名称、ID 编辑工具**：

1. 推荐用 **HTML 网页版**（Mac 浏览器直接打开，无需虚拟机）
2. 点击**汇入**，加载 `wf_pack.bin`
3. 修改表盘名称和 ID：
   - ID 为 **9 位数字**
   - JS 小程序表盘建议 `26626` 开头 + 4 位数字（如 `266260001`）
4. 点击**汇出**保存

> 详见第 3 节「配套工具：米环表盘 BIN 档名称、ID 编辑工具」

#### Step 5：安装到手环

1. 将 `wf_pack.bin` 从虚拟机传到 Android 手机（共享文件夹 / AirDrop / 微信）
2. 在手机上打开 **AstroBox**（或米坛"表盘自定义工具"）
3. 确保手环已连接手机蓝牙
4. 在 App 中选择 `wf_pack.bin`，推送到手环
5. 手环会自动重启表盘，显示你的自定义表盘

---

## 5. 常见问题

### Q1：Mac 上能不能不用虚拟机？太占空间了。

虚拟机（Windows 11 约 30~50GB）确实不小。以下是几种更轻量的替代方案，按推荐度排序：

**方案一：Mac 原生跑 Java JAR（最推荐，0 额外空间）**

WatchfacePackToolMi8 本质是 Java 程序（依赖 JDK 8），Java 天然跨平台。如果工具包里有 `.jar` 文件，可以直接在 Mac 上运行：

```bash
# 1. Mac 上安装 JDK 8
brew install openjdk@8

# 2. 解压打包工具，找到 .jar 文件
unzip 打包工具v1.4.zip -d watchface-tool

# 3. 直接运行
cd watchface-tool
java -jar WatchfacePackTool.jar
```

> 如果工具只有 `.exe`，可以尝试用解压软件（如 The Unarchiver）打开 `.exe`，里面可能嵌套了 `.jar`。或者用 `unzip` 命令直接解压 `.exe` 文件。

**方案二：Wine / CrossOver（轻量兼容层，约 1~2GB）**

- **Whisky**（免费，Apple Silicon 原生）：基于 Wine，专为 Mac 设计的 Windows 应用运行器
- **CrossOver**（付费，有试用）：比 Wine 更稳定，兼容性好
- **WineBottler**（免费）：老牌 Mac Wine 封装工具

> ⚠️ Wine 运行 Java 桌面程序稳定性因程序而异，建议先试方案一。

**方案三：云电脑（按需付费，不占本地空间）**

如果只需要偶尔打包一次，云电脑比本地虚拟机更划算：

| 平台 | 特点 |
| --- | --- |
| **阿里云无影** | 按量付费，有免费试用，浏览器访问 |
| **腾讯云云桌面** | 按需计费，Windows 环境即开即用 |
| **华为云 Workspace** | 企业级，有试用额度 |
| **网易云电脑** | 偏游戏场景，也能运行 Windows 程序 |

> 流程：开通云电脑 → 浏览器远程桌面 → 上传工具和素材 → 打包 → 下载 `.bin`。一次打包几毛钱。

**方案四：最小化虚拟机（约 10~15GB）**

如果上述方案都不行，可以装 **Windows 10 LTSC 精简版**，比标准 Windows 11 小一半以上。

**总结建议**：

| 你的情况 | 推荐方案 |
| --- | --- |
| 只要能跑打包工具 | 方案一（Mac 原生 Java），不占额外空间 |
| 打包工具 Mac 跑不了 | 方案二（Whisky/Wine），1~2GB |
| 也需要 Mi-Create 做 UI | 老老实实装 VM，或方案三（云电脑）临时用 |
| 偶尔打包一次 | 方案三（云电脑），最省本地空间 |

### Q2：支持哪些手环型号？

WatchfacePackToolMi8 支持小米手环 8、9、10 Pro、11 等 Vela 胶囊屏机型。手环 11 的胶囊屏需要注意分辨率、安全边距和 AOD 息屏素材的配置。

### Q3：Mi-Create 和 EasyFace 有什么区别？

两者都是社区表盘 UI 设计工具。Mi-Create 与 WatchfacePackToolMi8 搭配是当前主流工作流。EasyFace 可能使用不同的工程格式（`.face`）。选择与你打包工具链匹配的工具即可。

### Q4：这个仓库 `ev-face` 是快应用，跟表盘有什么关系？

本仓库 `ev-face` 是一个 **Vela JS 快应用**工程（`.rpk`），不是表盘（`.bin`）。

- 如果你想做**独立腕上应用**（在手环应用列表里打开的那种），继续用本仓库 + `aiot-toolkit` 即可。
- 如果你想做**系统表盘**（替代手环主屏幕），需要按本文流程，另外创建 Mi-Create 工程。

### Q5：这些工具的下载地址？

| 工具 | 下载来源 |
| --- | --- |
| **WatchfacePackToolMi8** | https://www.bandbbs.cn/threads/6819/（需登录米坛账号） |
| **BIN 名称/ID 编辑器** | https://www.bandbbs.cn/resources/5800/（作者 yitomlai，有 exe + html 双版本） |
| **Mi-Create** | 在 https://www.bandbbs.cn 搜索"Mi-Create" |

---

## 6. 参考资源

- **米坛 BandBBS**：https://www.bandbbs.cn —— 小米手环社区，有大量表盘开发教程和工具
- **WatchfacePackToolMi8 原帖**：https://www.bandbbs.cn/threads/6819/
- **BIN ID 编辑器**：https://www.bandbbs.cn/resources/5800/
- **JDK 8 下载**：https://adoptium.net/
- **本仓库快应用打通方案**：[小米手环10Pro-表盘HelloWorld打通方案.md](./小米手环10Pro-表盘HelloWorld打通方案.md) —— 快应用路线（`.rpk`）的完整流程