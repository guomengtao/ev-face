-- S0-P 探针 A：只画一个全屏红色底块
-- 目的：把「引擎是否加载 _app_main.lua」与「Font/Label 是否可用」两件事分开。
-- 只用 lvgl.Object，不用 Font、不用 Label、不用 dataman。
local lvgl = require("lvgl")

local root = lvgl.Object(nil, {
  w = lvgl.HOR_RES(),
  h = lvgl.VER_RES(),
  bg_color = 0xFF0000,
  bg_opa = lvgl.OPA(100),
  border_width = 0,
  pad_all = 0,
})
root:clear_flag(lvgl.FLAG.SCROLLABLE)

-- 探针可见性标记：左上角一块蓝色小方块（坐标系无关，确认绘制在跑）
lvgl.Object(root, {
  w = 60,
  h = 60,
  x = 10,
  y = 10,
  bg_color = 0x0000FF,
  bg_opa = lvgl.OPA(100),
  border_width = 0,
  pad_all = 0,
})
