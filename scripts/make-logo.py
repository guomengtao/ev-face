#!/usr/bin/env python3
"""生成 ev-face 应用图标（纯圆形，无方形底）。

2026-11-04 Tom 裁定：
  原图是「深色圆角方形底 + 圆表盘」两层，方形底属多余外框；
  手环 launcher 本身按圆形/胶囊形裁切，外面再加方底只是白占面积。
  改为整幅即表盘本体：透明底 + 圆形盘面撑满画布，直径约 100。

画布 100×100 RGBA，4× 超采样后缩回（抗锯齿）。
品牌色取自改造前的旧 logo（避免色值漂移）：
  盘面  #182034 (24,32,52)
  青色  #38C7E6 (56,199,230)
  白    #EBF0FA (235,240,250)

用法：python3 scripts/make-logo.py [输出路径]
"""
import math
import os
import sys

from PIL import Image, ImageDraw

SS = 4                      # 超采样倍数
SIZE = 100                  # 最终边长
W = SIZE * SS

DISC = (24, 32, 52, 255)    # 盘面
CYAN = (56, 199, 230, 255)  # 表圈 / 强调
WHITE = (235, 240, 250, 255)

# 圆形半径：留 1px（100 尺度）抗锯齿余量，直径 98 ≈ Tom 要的「大概 100」
R = 49 * SS
C = W / 2


def pt(angle_deg, radius):
    """角度以 12 点方向为 0°，顺时针为正。"""
    a = math.radians(angle_deg - 90)
    return (C + radius * math.cos(a), C + radius * math.sin(a))


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "src", "common", "logo.png")

    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # 1. 盘面（整个圆就是图标本体，外面不留方框）
    d.ellipse([C - R, C - R, C + R, C + R], fill=DISC)

    # 2. 表圈：青色细环，压在盘面边上
    bezel = 2.6 * SS
    d.arc([C - R + bezel / 2, C - R + bezel / 2,
           C + R - bezel / 2, C + R - bezel / 2],
          start=0, end=360, fill=CYAN, width=int(bezel))

    # 3. 刻度：主刻度（12/3/6/9）长且粗，其余短且细
    for i in range(12):
        major = (i % 3 == 0)
        ang = i * 30
        r_out = R - 6 * SS
        r_in = r_out - (9 * SS if major else 5 * SS)
        d.line([pt(ang, r_in), pt(ang, r_out)],
               fill=WHITE if major else (235, 240, 250, 160),
               width=int((2.6 if major else 1.6) * SS))

    # 4. 指针：10:10 经典展示位
    hx, hy = pt(-60, R * 0.44)   # 时针 → 10 点方向
    mx, my = pt(60, R * 0.66)    # 分针 → 2 点方向
    d.line([(C, C), (hx, hy)], fill=WHITE, width=int(3.4 * SS))
    d.line([(C, C), (mx, my)], fill=WHITE, width=int(2.4 * SS))

    # 5. 中心点：青底白芯
    cr = 3.2 * SS
    d.ellipse([C - cr, C - cr, C + cr, C + cr], fill=CYAN)
    cr2 = 1.4 * SS
    d.ellipse([C - cr2, C - cr2, C + cr2, C + cr2], fill=WHITE)

    img = img.resize((SIZE, SIZE), Image.LANCZOS)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img.save(out)
    print(f"✅ {out}  {img.size} {img.mode}")


if __name__ == "__main__":
    main()
