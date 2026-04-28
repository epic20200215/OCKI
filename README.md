# OCKI Mobile（Expo / React Native）

## Windows：请使用英文路径

若项目所在**根路径含中文或其它非 ASCII 字符**，`expo prebuild` 可能失败（表现为找不到 `MainApplication`）。请将仓库移到纯英文路径后，在本目录执行预构建与打包。

## 应用图标（临时）

当前 `assets/images/icon.png`、`splash-icon.png`、`android-icon-foreground.png` 等为**临时章鱼形象**，正式美术到货后可直接**同名替换**（见 `app.json` 引用路径）。

## 常用命令

```bash
npm install
npm run lint && npm run typecheck && npm test
npx expo prebuild --platform android --clean
```

### Web 端快速测试

日常测试产品流程请使用：

```powershell
npm run web
```

该命令会跳过在线生图，只同步当前已有素材注册表并启动 Expo Web，避免因为 OpenAI/Ark/ComfyUI 不可用导致 Web 无法启动。浏览器访问终端输出的地址，默认通常是 `http://localhost:8081`。

需要静态验证 Web bundle 时使用：

```powershell
npm run web:export
```

如果只想打开一个稳定的本地预览服务器，不需要热更新，使用：

```powershell
npm run web:preview
```

该命令会先导出 Web bundle，再在 `http://127.0.0.1:8081` 提供静态预览。

只有在明确要补齐或刷新生成美术素材时，才使用：

```powershell
npm run web:with-generated-assets
```

### Windows 一键打 Debug APK（需本机 Android SDK）

1. 安装 [Android Studio](https://developer.android.com/studio) 或仅装 command-line tools，记下 **SDK 路径**（常见为 `%LOCALAPPDATA%\Android\Sdk`）。
2. 设置环境变量：`JAVA_HOME`（JDK 17+）、`ANDROID_HOME`（Sdk 目录）。
3. 在 `ocki-mobile` 下执行：

```powershell
.\scripts\build-android-apk.ps1
```

产物：`android\app\build\outputs\apk\debug\app-debug.apk`。打 release 包：`.\scripts\build-android-apk.ps1 -Variant release`（需配置签名）。

预构建生成 `android/` 后（首次或依赖变更后需要）也可手动：

```bash
cd android
# 在 android/local.properties 中写入 sdk.dir=你的SDK路径（反斜杠转义）
gradlew.bat assembleDebug
```

Debug APK 默认输出：`android/app/build/outputs/apk/debug/app-debug.apk`。

## 环境变量（可选）

- `EXPO_PUBLIC_AI_PROXY_URL`：AI Serverless 代理根地址（无则客户端使用离线占位逻辑）。可参考仓库内 `.env.example`。

## 云构建（APK）

已配置 [`eas.json`](./eas.json) 中 `preview` 的 Android `buildType: apk`。安装 [EAS CLI](https://docs.expo.dev/build/introduction/) 并登录后，可在**任意路径**的克隆仓库上执行 `eas build -p android --profile preview`，由云端完成构建。
