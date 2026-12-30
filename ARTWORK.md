# 旅人衣橱与鲸尾

本版沿用第二测试版用内置生图工具（ImageGen）参考项目已有旅人画了 21 张透明 PNG 图集。下表的链接保存了各张图的最终提示词。成品图集在配套源码的 `game/`，也可以在 Windows 目录的 `resources/app/game/` 找到同名文件。安卓正式版修复编号图集加载，原图与构图保持一致。使用范围和原作者见 [素材署名](ASSETS.md)。

## 先看游戏里的组合效果

[橘贝装的六个摆尾位置](images/knit-rain.png) · [六套向左撑伞](images/umbrellas-left.png) · [六套向右撑伞](images/umbrellas-right.png)

![橘贝装的 24 个动作](images/knit-sheet.png)

[海风水手服](images/sailor-sheet.png) · [麦田草帽裙](images/meadow-sheet.png) · [山茶红斗篷](images/camellia-sheet.png) · [十种职业、远行和花摊](images/workers-sheet.png) · [街角旅人](images/roadart.png)

这些对照图调用游戏的角色绘制函数，以静态背景展示动作。带界面的图来自 Windows 隔离测试程序或浏览器预览。

## 图集与提示词

表里的名称对应 `game/名称.png`。每套日常衣服有 24 个动作，每套工作或出行装有 16 个，两个街角形象各有 21 个。合计 330 个角色与动作组合。朝向和摆尾变化另计。

| 用途 | 点击查看该图集的生成提示词 |
| --- | --- |
| 四套日常衣装 | [harborwear](art/harborwear.txt) |
| 烘焙、邮局、茶屋、渔场 | [workshop](art/workshop.txt) |
| 工坊、杂货、磨坊、牧场 | [workbench](art/workbench.txt) |
| 展馆、温泉、远行、花摊 | [coastwork](art/coastwork.txt) |
| 被抱起、跌坐、抹泪、安心 | [tide0care](art/tide0care.txt) · [tide1care](art/tide1care.txt) · [tide2care](art/tide2care.txt) · [tide3care](art/tide3care.txt) |
| 走动、挥手、说话 | [tide0trail](art/tide0trail.txt) · [tide1trail](art/tide1trail.txt) · [tide2trail](art/tide2trail.txt) · [tide3trail](art/tide3trail.txt) |
| 落水、游泳、上岸、侧睡 | [tide0sea](art/tide0sea.txt) · [tide1sea](art/tide1sea.txt) · [tide2sea](art/tide2sea.txt) · [tide3sea](art/tide3sea.txt) |
| 送蛋糕、购物、分面包、写日记 | [tide0errands](art/tide0errands.txt) |
| 搬家、递伞、犯困 | [tide0house](art/tide0house.txt) |
| 抱碗和顶盆旅人的路边动作 | [roadsteps](art/roadsteps.txt) |
| 六种服装的持伞动作与独立伞面 | [rainwalk](art/rainwalk.txt) · [raincanopy](art/raincanopy.txt) |

## 在游戏中组合

- 旅人的尾鳍取自原有 `game/mini.png` 的第三个奔跑姿态。这个姿态保留了两片完整鳍叶。游戏在衣服下接出尾根，按辫子长度和姿势微调，整条尾巴绕同一位置摆动。溟月本人的原图未改动。
- 每种撑伞姿势都有手握的弯柄。伞杆从握点向上连到独立的伞面，帽子与伞面之间留出空隙。方向改变时所有层一起翻转。原始 `tide0house` 和 `roadsteps` 里的旧撑伞格弃用，加载期间也不会显示。
- `game/tailorframes.js` 记录裁框和尾根，`game/tailor.js` 负责姿态和分层。运行 `tests/poses153b.cjs` 可检查两侧鳍叶、根部、画框留白、握伞方向和帽顶间距。
- 六幅远行明信片由 `game/lanternart.js` 用像素绘图生成，不需要加载图集或联网。

