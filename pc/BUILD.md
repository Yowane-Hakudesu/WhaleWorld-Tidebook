# Windows x64 · Whale World 1.6.0 正式版 · 1.6.0.1

在 Windows 10 或 11 上安装 Node.js 24。在本目录执行以下命令。首次构建需要联网，正式包使用 Electron 45.8.2。

```powershell
npm install --no-save --package-lock=false electron@45.8.2 resedit@3.1.1 sharp@0.35.6 pe-library@2.0.3
node tests.cjs
node build.mjs
```

也可以将 `WHALE_ELECTRON_DIST` 指向校验过的 Windows x64 Electron 解压目录，其中应有 electron.exe 和 version。构建脚本会拒绝复用已有输出。请先把上次的目录另存，再重新构建。

启动 `build/WhaleWorld-1.6.0-Windows/WhaleWorld.exe`，分发时保留整个文件夹，包括运行库、资源和许可。免安装版未做 Windows 代码签名。预编译包的校验值见对应 GitHub Release 的 SHA256SUMS。

主进程负责窗口、系统托盘、SQLite 和 AI 服务。preload 只向本地游戏公开必要接口。角色文本在 roles.json，与 Android 的 SeaAI.java 同步维护。测试只访问本机模拟接口，无需真实密钥。

开启后台陪伴后，程序在当前用户的 `HKCU\Software\Classes\AppUserModelId\world.whale.mingyue.desktop` 登记通知名称与图标位置。移动文件夹后重新打开即可刷新。没有开机启动项。通知使用随包提供的四张透明表情，系统不支持时尝试托盘气泡。可在设置中单独关闭通知。

存档在 `%APPDATA%\WhaleWorld`。备份前请完全退出程序并复制整个目录。密钥由当前 Windows 账户保护，换机需重新配置。
