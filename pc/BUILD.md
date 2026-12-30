# Windows x64 · Whale World 1.6.1 正式版 · 1.6.1.1

在 Windows 10 或 11 上安装 Node.js 24。在本目录执行以下命令。首次构建需要联网，正式包使用 Electron 45.8.2。

```powershell
npm install --no-save --package-lock=false electron@45.8.2 resedit@3.1.1 sharp@0.35.6 pe-library@2.0.3
node tests.cjs
node build.mjs
```

也可以将 `WHALE_ELECTRON_DIST` 指向校验过的 Windows x64 Electron 解压目录，其中应有 electron.exe 和 version。构建脚本会拒绝复用已有输出。请先把上次的目录另存，再重新构建。

启动 `build/WhaleWorld-1.6.1-Windows/WhaleWorld.exe`，分发时保留整个文件夹，包括运行库、资源和许可。免安装版未做 Windows 代码签名。预编译包的校验值见对应 GitHub Release 的 SHA256SUMS。

在主窗口按 F8 打开「桌边陪伴」。桌宠和小屋共用溟月的衣装与状态，拖动可以跨屏，双击回到游戏。F9 保留原来的置顶小窗。桌宠、天气窗和漂流瓶都默认关闭。桌边显示独立于后台陪伴开关。没有开启后台陪伴时，最小化会暂停小镇，已开始的专注倒计时仍按实际时间计算。锁屏时伴随窗自动隐藏。专注结束提示可关，暂停桌边显示也会暂停专注倒计时。

天气窗仅按选择绘制固定的游戏场景。桌角漂流瓶在开启后台陪伴且未静音时替代普通通知，显示本地事件和预设回信。窗口不读取桌面、对话或密钥。切回普通通知或回到前台会收起瓶子。打包必须保留 resources/app 下的 buddy.cjs、buddypreload.cjs、companion 及 game 中的 desktopbuddy 文件。

主进程负责窗口、系统托盘、SQLite 和 AI 服务。preload 只向本地游戏公开必要接口。角色文本在 roles.json，与 Android 的 SeaAI.java 同步维护。测试只访问本机模拟接口，无需真实密钥。

开启后台陪伴后，程序在当前用户的 `HKCU\Software\Classes\AppUserModelId\world.whale.mingyue.desktop` 登记通知名称与图标位置。移动文件夹后重新打开即可刷新。没有开机启动项。通知使用随包提供的四张透明表情，系统不支持时尝试托盘气泡。可在设置中单独关闭通知。

存档在 `%APPDATA%\WhaleWorld`。备份前请完全退出程序并复制整个目录。密钥由当前 Windows 账户保护，换机需重新配置。
