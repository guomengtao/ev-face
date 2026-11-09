#!/usr/bin/env python3
"""S0-P：把最小 Lua 表盘推到 Vela 模拟器（替代 LuaDevTemplate 的 PowerShell 脚本）。

只做三件事：
1. 在 /data/app/watchface/market/<id>/lua/ 放 main.lua；
2. 把 <id> 写进 watchface_list.json 并置 in_use=1（其余非 AOD 表盘置 0）；
3. 可选 adb reboot 触发重载（模板全新部署同样 reboot）。

用法：
  python3 deploy.py --serial emulator-11002
  python3 deploy.py --serial emulator-11002 --reboot
  python3 deploy.py --serial emulator-11002 --id 982734651 --no-reboot
"""

import argparse
import json
import os
import subprocess
import sys
import tempfile

LIST_PATH = "/data/app/watchface/watchface_list.json"
MARKET = "/data/app/watchface/market"


def run(serial, *args, check=True):
    cmd = ["adb", "-s", serial] + list(args)
    p = subprocess.run(cmd, capture_output=True, text=True)
    if check and p.returncode != 0:
        sys.stderr.write("FAIL: %s\n%s\n%s\n" % (" ".join(cmd), p.stdout, p.stderr))
        raise SystemExit(p.returncode)
    return p.stdout


def read_list(serial):
    raw = run(serial, "shell", "cat", LIST_PATH)
    raw = raw.lstrip("\ufeff")
    if not raw.strip():
        raise SystemExit("watchface_list.json 为空或读取失败")
    return json.loads(raw)


def ensure_dir(serial, path):
    # NuttX nsh 的 mkdir 没有 -p，逐级创建；已存在报错忽略。
    parts = path.strip("/").split("/")
    cur = ""
    for part in parts:
        cur += "/" + part
        run(serial, "shell", "mkdir", cur, check=False)


def pick_id(watchfaces, requested):
    ids = {str(w.get("id")) for w in watchfaces}
    if requested:
        if str(requested) in ids:
            print("[deploy] 复用已存在条目 id=%s" % requested)
        return str(requested)
    for candidate in range(982734651, 982734699):
        if str(candidate) not in ids:
            return str(candidate)
    raise SystemExit("找不到可用 id，请用 --id 指定")


def build_entry(wid, name):
    return {
        "id": wid,
        "name": name,
        "name_translation": [],
        "version": "0",
        "type": "1",
        "in_use": "1",
        "is_delete": "0",
        "editable": "0",
        "support_album": "0",
        "support_AOD": "0",
        "support_dark_mode": "0",
        "sku": "0",
        "power_consumption": "3",
        "theme_count": "1",
        "color_table": [],
        "color_group_table": [],
        "trial_period": "0",
        "theme_type_info": [{"name": "", "type": "0"}],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--serial", required=True)
    ap.add_argument("--id", default=None)
    ap.add_argument("--name", default="EvCourseLuaPoc")
    ap.add_argument("--main", default=os.path.join(os.path.dirname(__file__), "..", "watchface", "fprj", "app", "lua", "main.lua"))
    # 真·表盘包需要 config.json + preview.bin + uidmap.map，且入口名为 lua/main_themeN.lua
    ap.add_argument("--baseline", default=None, help="内置包目录（本地），推其 config.json/preview.bin/uidmap.map")
    ap.add_argument("--entry-name", default="main.lua", help="入口文件名，band 系应为 main_theme1.lua")
    ap.add_argument("--reboot", action="store_true")
    ap.add_argument("--no-reboot", dest="reboot", action="store_false")
    ap.set_defaults(reboot=False)
    args = ap.parse_args()

    main_lua = os.path.abspath(args.main)
    if not os.path.isfile(main_lua):
        raise SystemExit("找不到 main.lua: %s" % main_lua)

    data = read_list(args.serial)
    watchfaces = data["watchface_list"]
    wid = pick_id(watchfaces, args.id)

    ensure_dir(args.serial, "%s/%s/lua" % (MARKET, wid))

    # 先补基线三件（引擎装载必备），缺一不可
    if args.baseline:
        base = os.path.abspath(args.baseline)
        for fn in ("config.json", "preview.bin", "uidmap.map"):
            src = os.path.join(base, fn)
            if not os.path.isfile(src):
                raise SystemExit("基线缺文件: %s" % src)
            run(args.serial, "push", src, "%s/%s/%s" % (MARKET, wid, fn))
            print("[deploy] baseline %s -> %s/%s/%s" % (fn, MARKET, wid, fn))

    run(args.serial, "push", main_lua, "%s/%s/lua/%s" % (MARKET, wid, args.entry_name))

    entry = build_entry(wid, args.name)
    idx = next((i for i, w in enumerate(watchfaces) if str(w.get("id")) == wid), -1)
    if idx >= 0:
        watchfaces[idx] = entry
    else:
        watchfaces.append(entry)

    # 只让普通表盘互斥；AOD（type=2）保持原状态。
    for w in watchfaces:
        if str(w.get("type")) != "2" and str(w.get("id")) != wid:
            w["in_use"] = "0"

    data["watchface_list"] = watchfaces
    fd, tmp = tempfile.mkstemp(suffix=".json")
    os.close(fd)
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    run(args.serial, "push", tmp, LIST_PATH)
    os.unlink(tmp)

    print("[deploy] id=%s -> %s/%s/lua/%s" % (wid, MARKET, wid, args.entry_name))
    print("[deploy] watchface_list.json 已更新，in_use=1")

    if args.reboot:
        print("[deploy] adb reboot …")
        run(args.serial, "reboot", check=False)


if __name__ == "__main__":
    main()
