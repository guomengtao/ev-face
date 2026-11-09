-- Ev 课程表 · 最小 Lua 表盘 PoC（S0-P0）
-- 目的：验证「真表盘能否用最通用、最简单的方式显示数字时间 + 课程剩余分钟」。
-- 只用三个已核实能力：lvgl.Object / lvgl.Label / dataman.subscribe。
-- 零图片、零字体文件、零交互、零传感器、零动画、零快应用依赖、零共享区读取。
-- 数据来源：本文件内嵌的示例课表常量（P1 才由生成器替换为 Ev 课程表 export JSON）。
--
-- API 依据（2026-11-09 核实）：
--   FangAiden/Vela_Application_Documentation docs-lua/dataman/overview.md
--     dataman.subscribe(key, obj, function(obj, value) ... end)
--     value 经 256 倍编码，须 value // 256；INT_MAX 表示数据无效
--     已知键名：timeHour(0-23) / timeMinute(0-59) / dateWeek / systemStatusBattery ...
--   FangAiden/LuaDevTemplate watchface/fprj/app/lua/main.lua
--     lvgl.Object(nil, { w = lvgl.HOR_RES(), h = lvgl.VER_RES(), ... })
--     lvgl.Label(root, { text, text_color, text_font = lvgl.Font("montserrat", 26, "normal"), align })
--   m0tral/MiWatchLuaWatchfaces MiBand8Pro/DigitalTime/app/lua/root.lua
--     createRoot() 的 bg_opa = lvgl.OPA(100)、pad_all、clear_flag(SCROLLABLE)

local lvgl = require("lvgl")
local dataman = require("dataman")

local INVALID = 2147483647

-- 示例课表：start / stop 均为「当天第几分钟」。闭开区间 [start, stop)。
-- P1 换成 Ev 课程表 export 的 schedule[].classes[]（time 为 "HH:MM - HH:MM"）。
local COURSES = {
  { name = "数学", start = 8 * 60,       stop = 8 * 60 + 45 },
  { name = "语文", start = 9 * 60 + 5,   stop = 9 * 60 + 50 },
  { name = "英语", start = 10 * 60 + 10, stop = 10 * 60 + 55 },
  { name = "物理", start = 11 * 60 + 5,  stop = 11 * 60 + 50 },
}

local hour, minute = -1, -1

local function two(n)
  return string.format("%02d", n)
end

-- 返回：状态文案, 剩余分钟（无课时为 nil）
local function findCourse(now)
  for i = 1, #COURSES do
    local c = COURSES[i]
    if now >= c.start and now < c.stop then
      return "上课中 " .. c.name, c.stop - now
    end
    if now < c.start then
      return "下节 " .. c.name, c.start - now
    end
  end
  return "今日无课", nil
end

local root = lvgl.Object(nil, {
  w = lvgl.HOR_RES(),
  h = lvgl.VER_RES(),
  bg_color = 0x000000,
  bg_opa = lvgl.OPA(100),
  border_width = 0,
  pad_all = 0,
})
root:clear_flag(lvgl.FLAG.SCROLLABLE)

local timeLabel = lvgl.Label(root, {
  text = "--:--",
  text_color = 0xFFFFFF,
  text_font = lvgl.Font("montserrat", 26, "normal"),
  align = { type = lvgl.ALIGN.CENTER, y_ofs = -30 },
})

local courseLabel = lvgl.Label(root, {
  text = "课程表 PoC",
  text_color = 0xFFFFFF,
  text_font = lvgl.Font("montserrat", 18, "normal"),
  align = { type = lvgl.ALIGN.CENTER, y_ofs = 20 },
})

local function refresh()
  if hour < 0 or minute < 0 then
    return
  end
  local now = hour * 60 + minute
  local state, left = findCourse(now)
  timeLabel:set { text = two(hour) .. ":" .. two(minute) }
  if left then
    courseLabel:set { text = state .. " · " .. tostring(left) .. " 分钟" }
  else
    courseLabel:set { text = state }
  end
end

-- 两个订阅各自缓存，任一更新都重绘两行；obj 参数在此不需要。
dataman.subscribe("timeHour", timeLabel, function(_, value)
  if value ~= INVALID then
    hour = value // 256
  end
  refresh()
end)

dataman.subscribe("timeMinute", timeLabel, function(_, value)
  if value ~= INVALID then
    minute = value // 256
  end
  refresh()
end)
