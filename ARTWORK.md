# 溟月的日常 · 1.5.4 正式版

点 **溟月头像 → 她的生活 → 动作与表情**。每套造型有 36 个单独的姿势，共 144 个组合。点击任意格可以放大，转身时手里的物件和鲸尾会一起转。下面的对照图由游戏实际绘制，额外加了格子和姿势名称，方便逐格核对。

[蓝白女仆装](images/poses-0.png) · [柠檬雨衣](images/poses-1.png) · [星星睡衣](images/poses-2.png) · [海风浴衣](images/poses-3.png) · [提袋步态](images/bag-study.png)

![星星睡衣的 36 个日常动作](images/poses-2.png)

## 这次绘制的 11 张图

使用内置生图工具（ImageGen）参考项目原有形象，生成 9 张透明人物图集、1 张小物图和 1 张画签图。表中各项链接为对应的提示词。原始成品均为同名 PNG，在配套源码的 `game/` 和 Windows 目录下的 `resources/app/game/` 内。每张人物图集从上到下依次为女仆装、雨衣、睡衣、浴衣。图集只绘制角色本体，游戏另按每格的腰部支点加一条原型鲸尾。

| 图集和提示词 | 从左至右的动作或物件 |
| --- | --- |
| [sunroom](art/sunroom.txt) | 揉眼睛、叠被子、擦窗子、伸懒腰 |
| [purchases](art/purchases.txt) | 数零钱、看价签、付款、提袋走 |
| [keepsake](art/keepsake.txt) | 放好礼盒、写日记、欢喜、吃蛋糕 |
| [tidephoto](art/tidephoto.txt) | 拍照、看相片、招手、出神 |
| [seasalt](art/seasalt.txt) | 尝海莓、喝汤、捧杯子、吃便当 |
| [bagwalk](art/bagwalk.txt) | 收步、迎面走、向远处走、背影 |
| [bagturn](art/bagturn.txt) | 提袋站立、侧面换步、迎面换步、背面换步 |
| [moonrise](art/moonrise.txt) | 抱枕头、睡乱了、喝水、捂耳朵 |
| [seagifts](art/seagifts.txt) | 送画签、害羞、凑近看、拾贝壳 |
| [littlethings](art/littlethings.txt) | 贝壳邮票、海棠发带、星砂海图、果酱小罐 |
| [wishcards](art/wishcards.txt) | [贝壳信](images/card-320.png)、[海棠结](images/card-ribbon.png)、[归航星](images/card-chart.png)、[甜一勺](images/card-jam.png) |

`livingframes.js` 记录取景框、脚底中轴和尾根位置。提袋的正面与背面分别交替迈脚，纸袋和衣服跟着角色移动。`bagturn` 收录了对换步方向的两次修订提示词，程序只加载最后一版。画签首次摆好对应小物后才会出现，重读保留原来的画和文字。相册另用游戏场景真实取景。

---

## 沿用的旅人衣橱与鲸尾 · 1.5.3 正式版

1.5.3 正式版沿用第二测试版的 21 张透明 PNG 图集。下表的链接保存了各张图的最终提示词。成品图集在配套源码的 `game/`，也可以在 Windows 目录的 `resources/app/game/` 找到同名文件。安卓正式版修复编号图集加载，原图与构图保持一致。使用范围和原作者见 [素材署名](ASSETS.md)。

### 先看游戏里的组合效果

[橘贝装的六个摆尾位置](images/knit-rain.png) · [六套向左撑伞](images/umbrellas-left.png) · [六套向右撑伞](images/umbrellas-right.png)

![橘贝装的 24 个动作](images/knit-sheet.png)

[海风水手服](images/sailor-sheet.png) · [麦田草帽裙](images/meadow-sheet.png) · [山茶红斗篷](images/camellia-sheet.png) · [十种职业、远行和花摊](images/workers-sheet.png) · [街角旅人](images/roadart.png)

这些对照图调用游戏的角色绘制函数，以静态背景展示动作。带界面的图来自 Windows 隔离测试程序或浏览器预览。

### 旅人图集与提示词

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
