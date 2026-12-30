# 1.7.0 正式版 · 验证记录

正式版沿用下方候选构建的玩法、图集和存档实现。游戏目录只更新设置页版本标识和源码声明。Windows 更新文件版本及程序包的版本标识，Android 沿用原应用标识和签名，版本码为 10804。

## 正式包复核

- 检查 Windows 1.7.0.2 文件版本、Android 清单、v3 签名、权限和对齐。使用随包的公开构建脚本另行构建，对照 Windows 文件和 APK 的非签名条目。
- 使用隔离资料验证 Windows 旧档升级、退出与重启。解出 APK 复查 WebView 文件名、衣橱和本版主要玩法。没有在 Android 设备上安装，也未调用真实在线服务。
- 保留原候选包的完整回归记录如下。浏览器和 APK 资源两组存在相同的场景，不能把它们相加当作独立功能数。

## 候选构建 1.7.0-test2 · 10701


从 1.7.0-test 到 1.7.0-test2 的 Windows 原生隔离测试使用独立的模拟玩家，核对升级、旅人、个人账本、到店付款、退出续买、画签、相册收藏和重启。压力场景使用 66 位旅人、528 轮长对话和 12 张满容量附近的游戏照片。

安卓与上一版签名证书一致，权限列表无变化，验证了 v3 签名、4 字节对齐、WebView 文件名、Java 探针和安装包内的实际资源。独立用源码重新构建 Windows 程序和无签名 APK 后，对比程序文件与 APK 非签名条目。

桌边窗口在独立的 Electron 进程中用本包的应用文件实测，涵盖三档尺寸、七个主窗口宽度、F8、透明桌宠与小屋切换、专注、蛋糕确认与余量、九种天气和四个固定视角。多屏区域用模拟坐标验证，锁屏、休眠、托盘、系统通知使用替身或模拟事件，未对真实系统触发。

Windows 实测从手账打开星历、潮迹、图鉴与潜水，在旧码头进入水母海，用 E 观察跃鲸、R 返航，再重启核对海洋图鉴及私人手记。Edge 测试包含季节旅行和时间隔离、走到六处地点解谜、风暴修路、四海域全发现、缺氧回船、模拟时钟变化、满相册和后台。16 个潜水服姿势按两个方向和九个摆角检查了画框边缘、尾鳍遮挡。

浏览器端使用 Edge 和模拟数据。未安装到安卓真机，未用真实模型服务，没有使用玩家档案。未验证的项目包括真实传感器、系统通知、设备后台回收和实际部署服务的差异。Windows 便携包未做代码签名。


补测窗口模式下 385 到 1680 像素的七种宽度、折叠侧栏、潜水提示对比度、地图遮挡和退出后恢复手账。


## 已运行的自动化用例

### 浏览器独立环境 · 78 组

agenda162、aid151、aid153b、apprentice153、audit162、bay150、beacon133、capacity153b、cast134、check、circle160、closet153f、companion、cove131、current138、days138、deskrain162、dive170、fair135、flowers1310、gazette160、guestroom153、harbor132、haven141、homebook153、homelife154、hoodrain162、indoor152、innfull153、island136、isle140、journal153b、lantern153b、leases160、legacyPress162、letters152、life120、living154、livingart154、long150、maprain162、meeting162、memories162、notices160、ownwish154、photobook154、pinshop160、porch160、porthole170、poses153b、pressure162、projects160、rainreview162、relief162、ripples160、screens153b、shelves170、shifts160、shoals170、shops160、shore154、skies170、sky151、sleep150、souvenirs162、startup151、stride152、stroll152、surf139、tailtips162、tide130、together1311、togs160、touchrain162、travel137、upgrade153、upgrade153b、voyage153b

### APK 解出的资源 · 46 组

agenda162、aid153b、audit162、capacity153b、circle160、closet153f、deskrain162、dive170、gazette160、homelife154、hoodrain162、journal153b、lantern153b、leases160、legacyPress162、living154、livingart154、maprain162、meeting162、memories162、notices160、ownwish154、photobook154、pinshop160、porch160、porthole170、poses153b、pressure162、projects160、rainreview162、relief162、ripples160、screens153b、shelves170、shifts160、shoals170、shops160、shore154、skies170、souvenirs162、stride152、tailtips162、togs160、touchrain162、upgrade153b、voyage153b

