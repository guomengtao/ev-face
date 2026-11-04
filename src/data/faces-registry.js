/**
 * 表盘注册表 —— 首页与列表页的唯一数据源
 * 规格：docs/信息架构-首页与列表页.md §6
 *
 * 铁律：本文件必须保持**纯数据**。不得 require 任何页面、组件或 js 实现，
 * 否则首页 require 它时会把三套表盘逻辑一起拖进首屏（20 款时启动明显变慢）。
 *
 * 字段：
 *   id       稳定标识，同时是"最近使用"存储里的键 → 改 id = 丢历史，不要改
 *   name     显示名（≤6 字，192 屏单行放得下）
 *   desc     一句说明（≤6 字，首页卡片副标题）
 *   route    页面路由，gen-routes.js 据此生成 manifest.router.pages
 *   thumb    缩略样式类名，固定 .t-<id>（首页 <style> 内定义，只画"型"不真渲染）
 *   cls      首页一表一色的配色键（首页 <style> 里定义 c-/s-/t- 三组类：
 *            卡片底色 / 顶部色条 / 副标题字色，-lit 后缀是"最近使用"升一档版本）
 *            注意：颜色必须走 class，不能走动态 style —— 动态 style 绑颜色会让
 *            整张卡不渲染（2026-11-04 实测）
 *   shapes   适配屏形：pill = 跑道屏 192×490；rect = 方屏 336×480
 *   tags     类别标签，列表页分组用（一个表盘只给一个主标签，避免同款出现在多组）
 *   featured 首页精选权重，0 = 不进精选位；首页按它降序取前 3（SLOTS）
 *   since    上架版本；featured 全为 0 时（无人维护）按它降序兜底，精选位不会空
 *
 * 新增一款表盘 = 加一条这里 + 建一个页面 + 页面 onShow 里写 markRecent("<id>")。
 * 漏写 markRecent 或漏建页面，gen-routes.js 会在构建前直接失败，不会静默上线。
 */
module.exports = [
  {
    id: "metal",
    name: "仿古金属",
    desc: "罗马刻度",
    route: "/pages/watch-face-metal",
    thumb: "t-metal",
    cls: "metal",
    shapes: ["pill", "rect"],
    tags: ["指针"],
    featured: 30,
    since: "1.0.6"
  },
  {
    id: "classic",
    name: "经典",
    desc: "白底大字",
    route: "/pages/watch-face-classic",
    thumb: "t-classic",
    cls: "classic",
    shapes: ["pill", "rect"],
    tags: ["数字"],
    featured: 20,
    since: "1.0.6"
  },
  {
    id: "chrono",
    name: "计时码表",
    desc: "双小盘日期",
    route: "/pages/watch-face-chrono",
    thumb: "t-chrono",
    cls: "chrono",
    shapes: ["pill", "rect"],
    tags: ["信息"],
    featured: 10,
    since: "1.0.6"
  },
  {
    id: "evpointer",
    name: "青铜罗盘",
    desc: "地支刻度",
    route: "/pages/watch-face-evpointer",
    thumb: "t-evpointer",
    cls: "bronze",
    shapes: ["pill", "rect"],
    tags: ["指针"],
    featured: 35,
    since: "1.0.24"
  },
  {
    id: "flip",
    name: "翻转钟",
    desc: "数字翻滚",
    route: "/pages/watch-face-flip",
    thumb: "t-flip",
    cls: "flip",
    shapes: ["pill", "rect"],
    tags: ["数字"],
    featured: 34,
    since: "1.0.24"
  },
  {
    id: "mac",
    name: "白卡指针",
    desc: "极简圆盘",
    route: "/pages/watch-face-mac",
    thumb: "t-mac",
    cls: "mac",
    shapes: ["pill", "rect"],
    tags: ["指针"],
    featured: 3,
    since: "1.0.28"
  }
]
