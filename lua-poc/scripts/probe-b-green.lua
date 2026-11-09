-- S0-P 探针 B：验证「本固件是否从 _lua/themeN/themeN.lua 执行第三方 Lua」
-- 与探针 A 同内容，只换投放路径；改用纯绿色，便于与上一轮的红色探针区分。
-- 只用 lvgl.Object，不用 Font / Label / dataman / corona。
local lvgl = require("lvgl")

local root = lvgl.Object(nil, {
  w = lvgl.HOR_RES(),
  h = lvgl.VER_RES(),
  bg_color = 0x00FF00,
  bg_opa = lvgl.OPA(100),
  border_width = 0,
  pad_all = 0,
})
root:clear_flag(lvgl.FLAG.SCROLLABLE)

lvgl.Object(root, {
  w = 80,
  h = 80,
  x = 20,
  y = 20,
  bg_color = 0x0000FF,
  bg_opa = lvgl.OPA(100),
  border_width = 0,
  pad_all = 0,
})
