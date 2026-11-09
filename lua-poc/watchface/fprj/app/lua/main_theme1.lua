-- Ev 课程表 · 最小 Lua 表盘 PoC（S0-P1 · band 系真入口）
--
-- 【入口契约 · 2026-11-10 从固件字符串取得，非推断】
--   strings vela-pre-4.0/vela_system.bin 命中：
--     lua/main_theme1.lua
--     package.path = package.path .. ";" .. "/watchface/lua/grow/?.lua"
--   即：band 系（9/10/10Pro）表盘包的入口是包内 lua/main_themeN.lua，
--   且入口第一件事必须把所属家族的框架目录追加进 package.path，
--   之后 require("lvgl") / require("dataman") 才能解析。
--   家族目录实测存在：/watchface/lua/{blackx,dilemma,grow,miuiwatchface}
--   本 PoC 借 grow 家族的框架（原生 Lua 表盘，主题号 1）。
--
-- 【能力边界】只用 lvgl.Object / lvgl.Label / dataman.subscribe。
--   零图片、零字体文件、零交互、零动画、零快应用依赖。
--   数据为文件内嵌示例课表（P1 才由生成器替换为 Ev 课程表 export JSON）。

package.path = package.path .. ";/watchface/lua/grow/?.lua"

local lvgl = require("lvgl")
local dataman = require("dataman")

local INVALID = 2147483647

-- 示例课表：start / stop 均为「当天第几分钟」，闭开区间 [start, stop)。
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

-- 两个订阅各自缓存，任一更新都重绘两行；value 经 256 倍编码。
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
