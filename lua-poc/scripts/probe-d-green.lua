-- S0-P 探针 D：真·表盘包（config.json + preview.bin + uidmap.map + lua/main_theme1.lua）
-- 目的：验证 band9 固件是否执行「第三方包内 lua/main_themeN.lua」，以及能否在该进程内自建 lvgl 对象。
-- 判据：① 全屏绿色（截图量化）② /tmp/poc_alive.txt 等标记文件出现（不依赖屏幕）。

local ok_lvgl, lvgl = pcall(require, "lvgl")

local function mark(path, text)
    local ok, err = pcall(function()
        local f = io.open(path, "w")
        if not f then error("open failed") end
        f:write(text)
        f:close()
    end)
    return ok, err
end

local reports = {}
reports[#reports + 1] = "probe-d start"
reports[#reports + 1] = "require lvgl=" .. tostring(ok_lvgl) .. " type=" .. type(lvgl)

if ok_lvgl and lvgl then
    local ok_draw, err_draw = pcall(function()
        local w = (lvgl.HOR_RES and lvgl.HOR_RES()) or 192
        local h = (lvgl.VER_RES and lvgl.VER_RES()) or 490
        local root = lvgl.Object(nil, {
            w = w,
            h = h,
            x = 0,
            y = 0,
            bg_color = 0x00FF00,
            bg_opa = 255,
            border_width = 0,
            pad_all = 0,
            radius = 0,
        })
        if root and lvgl.FLAG then
            pcall(function() root:clear_flag(lvgl.FLAG.SCROLLABLE) end)
        end
        -- 左上角再压一个蓝色小块，双重判据
        lvgl.Object(nil, {
            w = 60,
            h = 60,
            x = 0,
            y = 0,
            bg_color = 0x0000FF,
            bg_opa = 255,
            border_width = 0,
            pad_all = 0,
            radius = 0,
        })
        return w .. "x" .. h
    end)
    reports[#reports + 1] = "draw ok=" .. tostring(ok_draw) .. " " .. tostring(err_draw or "")
else
    reports[#reports + 1] = "lvgl require failed: " .. tostring(lvgl)
end

local body = table.concat(reports, "\n")
pcall(print, body)

-- 多路径写标记，任一处成功即证明脚本被执行
local paths = {
    "/tmp/poc_alive.txt",
    "/data/app/watchface/market/982734651/lua/poc_alive.txt",
    "/data/local/tmp/poc_alive.txt",
}
local marks = {}
for _, p in ipairs(paths) do
    local ok = mark(p, body)
    marks[#marks + 1] = p .. "=" .. tostring(ok)
end
pcall(print, table.concat(marks, " "))
