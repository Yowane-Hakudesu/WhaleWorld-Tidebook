# 从源码运行 Whale World

1.5.2「街角来信」的 Windows 和 Android 共用 `game/` 目录。Windows 文件版本为 `1.5.2.0`，Android 版本码为 `10508`。复现旧版 1.5.0 睡姿修正包 10503 时，请切换到 `v1.5.0-build10503`。原标签 `v1.5.0` 对应初版 10502。各版 Android 安装包共用包名 `world.whale.mingyue`。本地运行不需要在线模型或 API 密钥。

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
| `game/desktop.js`、`game/swim.js` | 键盘续步、N 键入口、游泳与水中朝向 |
| `game/letters.js`、`game/quay.js`、`game/quay.css` | 每日留言、交接校验、回信册、零钱包与时光轴 |
| `game/stroll.js`、`game/neighbors.js`、`game/neighborhood.js` | 居民约伴、行走与共同行迹 |
| `game/view.js`、`game/cast.js`、`game/tail.js` | Canvas 场景、角色图集、原尾巴和呼吸动画 |
| `game/archive.js`、`game/mind.js`、`game/everyday.js` | 档案、角色上下文、日记、心事 |
| `game/baylife.js`、`game/harbor.js`、`game/swim.js` | 居民出入、赠礼、旅人作息、下水与返航 |
| `android/Main.java`、`android/SeaAI.java`、`android/Chronicle.java` | WebView、在线模型适配、SQLite 档案 |
| `tests/` | 浏览器回归测试、Android 侧测试探针 |

## 回归测试

使用 Node.js 24 和 Microsoft Edge。在根目录安装测试依赖，执行 1.5.2 的四组新增用例及此前的六组重点用例。

```powershell
npm install --no-save --package-lock=false playwright-core@1.66.0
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

`stride152` 检查斜向朝向、真实转角和斜游。`letters152` 检查接单、跨日、自动控制、库存变化与隐私。`indoor152` 逐户验证送件和赠礼。`stroll152` 检查相约、避让、重载和中断。

用例通过独立的浏览器上下文和模拟接口运行，不使用真实服务凭据。截图写入 `tests/`。其余测试可按文件单独运行。旧档迁移用例 `surf139.cjs`、`flowers1310.cjs` 需要从 [历代 Release](https://github.com/Yowane-Hakudesu/WhaleWorld-Tidebook/releases) 的 1.3.7、1.3.8、1.3.9 APK 中解压各自的 `assets/` 内容，让对应的 `build/baseline-版本号/index.html` 存在。

```powershell
foreach ($test in Get-ChildItem tests -Filter *.cjs) {
    node $test.FullName
    if ($LASTEXITCODE) { throw $test.Name }
}
```

浏览器移动尺寸预览只验证布局和游戏逻辑。覆盖升级、旧档迁移、后台恢复和权限提示需要用 Android 模拟器或真机另行核对。使用在线服务进行额外测试时，先确认地址、发送内容和费用。
