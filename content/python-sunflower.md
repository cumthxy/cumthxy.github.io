---
title: 用 Python 种一朵向日葵
date: 2026-12-12
featured: true
description: 每次只转动一点点，把 800 个圆点排成一朵花。用 Python 标准库画两张 SVG，看看 135° 和黄金角的区别。
tags:
  - Python
  - 数据可视化
---

如果手里有 800 粒种子，每放下一粒，就往外挪一点，再转过一个固定的角度。最后会得到什么？

![深蓝底色上，800 个圆点从暖黄花心向外过渡到粉紫和浅蓝，排成向日葵般的螺旋](./images/sunflower.svg)

仔细看花心附近的橙色圆点。顺着它们往外走，你能找到一条向右弯的螺旋。换个方向看，又能找到一条向左弯的。画这张图时，我一条曲线也没画。

## 相差两度多，结果差多远？

![同样的 800 个点，左侧按 135 度排成八条射线，右侧按黄金角铺成圆盘](./images/angles.svg)

左图每次转 **135°**，右图每次转 **约 137.508°**。点的数量、大小、配色都一样。

左图为什么只有八条线？因为转八次恰好是 `8 × 135° = 1080°`，整整三圈。第九粒种子又落在了第一粒的方向上，只是离圆心更远。

右图用的是黄金角，计算式是 `180 × (3 − √5)`。它占一整圈的比例是无理数，连续旋转任意正整数次都不会精确回到原来的方向。再配合合适的半径，圆点就能铺满花盘。

## 用 Python 画出来

把下面的代码保存为 `flower.py`，在同一目录运行 `python3 flower.py`。只用 Python 标准库，不需要安装绘图库。

```python
from math import cos, radians, sin, sqrt
from pathlib import Path

golden = 180 * (3 - sqrt(5))
colors = ["#f9e2af", "#fab387", "#f5c2e7", "#cba6f7", "#89b4fa"]

def flower(angle, x, scale):
    dots = []
    for i in range(800):
        r = 8 * sqrt(i)
        a = radians(i * angle)
        cx = x + scale * r * cos(a)
        cy = 250 + scale * r * sin(a)
        color = colors[i // 160]
        dots.append(
            f'<circle cx="{cx:.2f}" cy="{cy:.2f}" '
            f'r="{5.6 * scale}" fill="{color}"/>'
        )
    return "".join(dots)

def save(name, drawing):
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 500">'
        '<rect width="900" height="500" fill="#1e1e2e"/>'
        + drawing + '</svg>'
    )
    Path(name).write_text(svg, encoding="utf-8")

save("sunflower.svg", flower(golden, 450, 1))
save("angles.svg", flower(135, 225, 0.88) + flower(golden, 675, 0.88))
```

运行后，当前目录会多出两个文件。用浏览器打开 `sunflower.svg` 可以看单朵花，打开 `angles.svg` 可以看两种角度的对照图。试着放大页面，圆点的边缘依然清晰。

## 半径为什么要开平方？

画到第 400 个点时，已经放下了一半的种子。要让密度大致均匀，它们应该占据一半的面积。圆的面积与半径的平方成正比，所以这时候半径应该达到最终半径的约 71%，而非 50%。这就是代码里 `sqrt(i)` 的作用。

还可以把最后一行的 `135` 换成 `144`，再运行一次。先猜猜左图会有几条射线，提示是 `144 × 5 = 720`。

图中的五种颜色取自 [Catppuccin Mocha 色板](https://catppuccin.com/palette/)，从花心向外依次是黄、桃、粉、紫和蓝。
