-- S0-P 探针 C：不依赖屏幕的「脚本是否被执行」判据
-- 1) 往可写目录写标记文件（多个候选路径，命中任意一个即证明脚本跑到了）
-- 2) 同时画全屏绿色 + 蓝色小块，若真能到表盘屏可肉眼确认
local lvgl = require("lvgl")

local stamp = tostring(os.time())
local paths = {
  "/tmp/poc_alive.txt",
  "/data/app/watchface/market/982734651/lua/poc_alive.txt",
  "/data/local/tmp/poc_alive.txt",
}
local hits = {}
for i = 1, #paths do
  local ok, f = pcall(io.open, paths[i], "w")
  if ok and f then
    pcall(function()
      f:write("alive " .. stamp .. "\n")
      f:close()
    end)
    hits[#hits + 1] = paths[i]
  end
end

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
  w = 60,
  h = 60,
  x = 10,
  y = 10,
  bg_color = 0x0000FF,
  bg_opa = lvgl.OPA(100),
  border_width = 0,
  pad_all = 0,
})

-- 在画面上也标出写成功了几条（若字体不可用则静默失败）
pcall(function()
  lvgl.Label(root, {
    text = "alive " .. #hits .. "/" .. #paths,
    text_color = 0xFFFFFF,
    align = { type = lvgl.ALIGN.CENTER, y_ofs = 0 },
  })
end)
