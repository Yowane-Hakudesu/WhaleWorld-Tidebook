# 从源码运行 Whale World

1.8.0 正式版「鲸湾往事」的 Windows 和 Android 共用 `game/` 目录。Windows 文件版本为 `1.8.0.1`，Android 版本码为 `10805`。复现旧版 1.5.0 睡姿修正包 10503 时，请切换到 `v1.5.0-build10503`。原标签 `v1.5.0` 对应初版 10502。各版 Android 安装包共用包名 `world.whale.mingyue`。本地运行不需要在线模型或 API 密钥。

## Windows x64

请按 [Windows 构建说明](pc/BUILD.md) 安装依赖并生成完整目录。发布包采用 Electron 45.8.2。Windows 和 Android 存档独立，两端均可离线游玩。自建 Windows 包也会使用 `%APPDATA%\WhaleWorld`。如需隔离测试，请使用单独的测试账户，或在旧版完全退出后先备份存档。

## 浏览器预览

在项目根目录运行以下命令，访问 [本地游戏](http://127.0.0.1:8105/)。

```sh
python -m http.server 8105 --bind 127.0.0.1 --directory game
```

这个入口便于调试触摸、地图和本地对白。浏览器使用本地存储，容量受限。SQLite 长期档案、传感器、通知、在线服务和生命周期需要对应平台环境验证。

## 在 Windows 构建 APK

安装 JDK 17、Android SDK Platform 35、Build Tools 35.0.0。把 `JAVA_HOME` 指向 JDK 目录，`ANDROID_HOME` 指向 SDK 目录。也可以用 `-jdk` 和 `-sdk` 显式传入。项目使用原生工具链，无需 Gradle。下列命令均在仓库根目录执行。

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\android\build.ps1
```

默认生成已对齐、尚未签名的 `release/WhaleWorld-unsigned.apk`。如需安装到自己的测试机，可以按下列示例为本地测试生成一次个人签名。已有密钥时跳过第一条，并改成自己的文件名和别名。

```powershell
& "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -alias localdev -keystore "$HOME\whale-local.p12" -storetype PKCS12 -keyalg RSA -keysize 3072 -validity 3650
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\android\build.ps1 -keystore "$HOME\whale-local.p12" -aliasName localdev
```

按提示输入密码，输出为 `release/WhaleWorld-personal.apk`。自签名包不能直接覆盖官方签名包。请用单独的模拟器测试，避免卸载正式版丢失本机存档。不要提交个人签名、密码、模型凭据或存档。

## 怎样找到实现

| 路径 | 用途 |
| --- | --- |
| `game/index.html`、`game/life.js`、`game/world.js` | 加载顺序、时钟、主循环、地图和陆地路径 |
| `game/desktop.js`、`game/swim.js` | 键盘续步、N、H、P 键入口、游泳与水中朝向 |
| `game/living.js`、`game/livingui.js`、`game/living.css` | 她的生活、前台行程、中断检查、本地问答、动作册 |
| `game/livingframes.js`、`game/livingart.js` | 四套装扮、208 个生活动作组合、尾根坐标、小物和画签 |
| `game/homelife.js`、`game/ownwish.js`、`game/tidewalk.js` | 家务、口味、起床、零钱购物、画签、顺路拾贝 |
| `game/photobook.js`、`game/photobook.css` | 从渲染中的游戏画布取景、预览与本机保存 |
| `game/homebook.js`、`game/apprentice.js`、`game/guestroom.js` | 安家手账、工位预约、到岗试工和独立客房 |
| `game/settlement.js`、`game/lantern.js` | 住处、衣服、花摊、日记、买礼与互助、前台行程和远行 |
| `game/lanternmap.js`、`game/lanternart.js` | 六间独立小屋、室内陈设、风景明信片 |
| `game/lanternui.js`、`game/lantern.css` | 生活、市场、衣橱和日记的界面 |
| `game/tailor.js`、`game/tailorframes.js` | 动作分层、尾鳍、服装和伞的握点，参见 [美术说明](ARTWORK.md) |
| `game/letters.js`、`game/quay.js`、`game/quay.css` | 每日留言、交接校验、回信册、零钱包与时光轴 |
| `game/stroll.js`、`game/neighbors.js`、`game/neighborhood.js` | 居民约伴、行走与共同行迹 |
| `game/view.js`、`game/cast.js`、`game/tail.js` | Canvas 场景、角色图集、原尾巴和呼吸动画 |
| `game/archive.js`、`game/mind.js`、`game/everyday.js` | 档案、角色上下文、日记、心事 |
| `game/baylife.js`、`game/harbor.js`、`game/swim.js` | 居民出入、赠礼、旅人作息、下水与返航 |
| `android/Main.java`、`android/SeaAI.java`、`android/Chronicle.java` | WebView、在线模型适配、SQLite 档案 |
| `game/pier.js`、`game/shifts.js`、`game/shops.js`、`game/projects.js` | 小镇手账、前台差事、柜台、摆摊及工程 |
| `game/leases.js`、`game/circle.js`、`game/togs.js` | 安家、生计、居民关系、衣装和天候 |
| `game/porch.js`、`game/ripples.js`、`game/pinshop.js` | 窗帘、雨衣、睡眠、长期心愿、送礼及发卡 |
| `game/gazette.js`、`game/notices.js` | 日报和公共留言的发布与追溯 |
| `game/desktopbuddy.js`、`pc/buddy.cjs`、`pc/buddypreload.cjs`、`pc/companion/` | 透明桌宠、小屋、专注、天气窗与漂流瓶。伴随窗口只收渲染数据和白名单事件 |
| `game/agenda.js`、`game/agenda.css` | 约定、赴约、散步路线、兴趣和成长 |
| `game/memories.js`、`game/memoryui.js` | 日期回看、原始记录、修订与获知途径 |
| `game/souvenirs.js` | 纪念匣、故地册、真实物品与在场者 |
| `game/skies.js`、`game/skies.css` | 四季、昼夜光影、星历、观测与合约 |
| `game/shelves.js`、`game/shelves.css` | 隐藏地点、寻路、天候入口和解谜 |
| `game/shoals.js`、`game/shoals.css` | 海洋生灵、海岸观察、风暴修复 |
| `game/dive.js`、`game/diveart.js`、`game/dive.css` | 旧码头登船、换气、海底观察与拍照 |
| `game/starlit.js`、`game/dream.js` | 三处梦境、七晚画页与星贝小径 |
| `game/coatbox.js`、`game/porch.js` | 雨衣心愿、柜台付款、挂钩和轮换 |
| `game/capsule.js`、`game/souvenirs.js` | 时间胶囊、照片副本、纪念物封条与原件归还 |
| `game/years.js` | 按年和月阅读鲸湾往事、里程碑及原档 |
| `android/Chronicle.java`、`pc/store.cjs` | 本机档案、相册和时间胶囊的 SQLite 存取与事务 |
| `tests/` | 浏览器回归测试、Android 侧测试探针 |

## 回归测试

可在根目录用 Node.js 24 执行 `node tests/capsuleStore180.cjs`，使用一次性数据核对 SQLite 中的时间胶囊。Android 的 CapsuleProbe.java 为宿主调用探针，需配合测试用 Context 与本地数据库单独运行。

安卓回归先编译并运行 tests/AssetProbe.java，让与安装包相同的 Main.assetFile 检查每个本地资源名。衣橱测试会从 android/Main.java 提取相同的允许规则，模拟本地资源请求，并检验每次绘制的图集、裁框、朝向与重试。可把 WHALE_GAME_DIR 指向解出的 APK 的 assets 目录。静态截图输出目录可通过 WHALE_CLOSET_SHOTS 设定。

使用 Node.js 24 和 Microsoft Edge。在根目录安装测试依赖。目录内有 Android 探针和多组浏览器回归。下列早期用例沿用各自的基线。近期用例可按文件名末尾数字单独挑选，`baytest.cjs` 是共用夹具。

- `upgrade153b` 需要第一测试版 10509。可从手头的 `WhaleWorld-1.5.3-test.apk` 提取 `assets/` 的内容，放到 `build/baseline-10509/`。也可以使用该版配套源码中的 `game/`。入口是 `build/baseline-10509/index.html`。
- `upgrade153` 使用 1.5.2 APK 的 `assets/`，放到 `build/baseline-1.5.2/`。没有旧版时，可以先单独运行与这些基线无关的用例。

```powershell
npm install --no-save --package-lock=false playwright-core@1.66.0
node tests/living154.cjs
node tests/livingart154.cjs
node tests/homelife154.cjs
node tests/ownwish154.cjs
node tests/photobook154.cjs
node tests/shore154.cjs
node tests/closet153f.cjs
node tests/poses153b.cjs
node tests/lantern153b.cjs
node tests/aid153b.cjs
node tests/journal153b.cjs
node tests/voyage153b.cjs
node tests/screens153b.cjs
node tests/capacity153b.cjs
node tests/upgrade153b.cjs
node tests/homebook153.cjs
node tests/apprentice153.cjs
node tests/guestroom153.cjs
node tests/upgrade153.cjs
node tests/innfull153.cjs
node tests/stride152.cjs
node tests/letters152.cjs
node tests/indoor152.cjs
node tests/stroll152.cjs
node tests/long150.cjs
node tests/bay150.cjs
node tests/sleep150.cjs
node tests/sky151.cjs
node tests/aid151.cjs
node tests/startup151.cjs
```

`living154` 逐个点开 144 格、放大、转身并测试加载失败。`livingart154` 检查两叶尾鳍的可见度、尾根重叠和地图绘制。`homelife154` 检查床、窗、进食、起床和中断。`ownwish154` 验证用自己的零钱按实际价格购买、到家、收画签、读档、残缺收支簿、失效送礼记录、最小化取消快门和无重复扣款。`photobook154` 检查取景、隐私、删除确认、珍藏、容量和读写失败。`shore154` 走通拾贝、继续前往目的地和本地问答。可按需设置 WHALE_LIVING_SHOTS、WHALE_PHOTO_SHOTS、WHALE_HOME_SHOTS 和 WHALE_OWN_SHOTS，指定静态截图目录。

`poses153b` 对比溟月原图和旅人的两片尾鳍，逐姿态检查根部、辫子遮挡、侧睡和游泳的边缘，以及六套衣服双向撑伞时的间距。`lantern153b` 检查花摊、消费、搬家与衣橱。`aid153b` 检查雨天照应、床位和库存变化。`journal153b` 检查日记归属、写作位置、检索与跨日。`voyage153b` 验证明信片、保留岗位与返程。另有 `screens153b` 跨尺寸交互、`capacity153b` 满员存档、`upgrade153b` 从 10509 升级。

`homebook153` 验证邀请、手账、留任和记忆隔离。`apprentice153` 逐个检查十家店的通勤、暂停、预约与工资。`guestroom153` 检查场景交互和布局。`upgrade153` 从 60 位住客的满员旧档开始，验证试工、换房与未完成委托。`innfull153` 验证 60 个班位、两班交接、模拟在线问答和存档大小。

`stride152` 检查斜向朝向、真实转角和斜游。`letters152` 检查接单、跨日、自动控制、库存变化与隐私。`indoor152` 逐户验证送件和赠礼。`stroll152` 检查相约、避让、重载和中断。

用例通过独立的浏览器上下文和模拟接口运行，不使用真实服务凭据。截图写入 `tests/`。其余测试可按文件单独运行。旧档迁移用例 `surf139.cjs`、`flowers1310.cjs` 需要从 [历代 Release](https://github.com/Yowane-Hakudesu/WhaleWorld-Tidebook/releases) 的 1.3.7、1.3.8、1.3.9 APK 中解压各自的 `assets/` 内容，让对应的 `build/baseline-版本号/index.html` 存在。

```powershell
foreach ($test in Get-ChildItem tests -Filter *.cjs) {
    if ($test.BaseName -in 'baytest','fixture','buddy161','capsuleStore180') { continue }
    node $test.FullName
    if ($LASTEXITCODE) { throw $test.Name }
}
```

浏览器移动尺寸预览只验证布局和游戏逻辑。覆盖升级、旧档迁移、后台恢复和权限提示需要用 Android 模拟器或真机另行核对。使用在线服务进行额外测试时，先确认地址、发送内容和费用。
