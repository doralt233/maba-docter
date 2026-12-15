# 医古文精读（离线 Android App）

一款专为中医与医古文学习者打造的**移动端离线精读 App**，基于 **React + TypeScript + Vite + Tailwind CSS + Capacitor** 构建，零网络依赖、零敏感权限、打开即用。

- **应用名称**：医古文精读
- **包名（Package ID）**：`com.yiguwen.reader`

## 收录篇目（完整全文）

1. **《秦医缓和》** — 《左传》（成公十年、昭公元年）
2. **《扁鹊传》** — 司马迁《史记·扁鹊仓公列传》
3. **《华佗传》** — 陈寿《三国志·魏书·方技传》
4. **《伤寒杂病论序》** — 张仲景《伤寒论》
5. **《养生论》** — 嵇康《嵇中散集》
6. **《大医精诚》** — 孙思邈《备急千金要方》
7. **《黄帝内经素问序》** — 唐代王冰序（又称《黄帝内经素问注序》）
8. **《宝命全形论》** — 《黄帝内经·素问》第二十五篇

## 核心功能

- **简繁一键切换与常驻功能栏**：点击顶栏「简 / 繁」即可一键在规范简体与古籍正字繁体之间切换，滑动阅读时上下功能栏保持常驻不自动隐藏，单手操作更稳定。
- **全文全字注音与点词查注**：开启「注音」后为正文所有汉字标注带声调拼音（优先采用重点词教材权威读音与语境多音字规则）；轻点虚线重点词即可弹出底部注释抽屉。
- **离线试卷、随机测试与错题本**。3 套综合模拟卷、8 套分篇专项卷及广西考频题库，共 305 题。可按题源、篇目和题型抽题，保存最近一场测试，交卷后逐题查看答案与解析；新增试卷页「错题本」，支持做错单选题自动收录、任意题型手动添加与移除、按篇目/题型/来源筛选以及错题本内直接重做巩固。详见 [v1.0.6 改动说明与参考资料](./CHANGELOG-v1.0.6.md)。
- **离线划词译注**。8 篇文章共 50 段、257 组原文与译文。长按拖选或点顶栏「选词」再依次点首尾两字。查单字时区分文中义与字典常见义。划选已对齐的分句可查看对应译文，其他片段提供原句参考。运行 `npm test` 可检查正文对齐和划词结果。详见 [v1.0.1 改动说明](./CHANGELOG-v1.0.1.md)。
- **生词本与首次使用引导**：支持一键收藏/移出、按篇目筛选与点击跳回原文定位；内置东方水墨卷轴开屏动画与首次启动 4 步使用引导（可在设置页随时重看）。
- **离线简繁互通搜索**：输入简体可搜繁体，输入繁体可搜简体与注释，按篇目分组展示，点击即居中滚动并触发 2.5 秒高亮脉冲。
- **国产安卓深度滚动兼容与原生适配**：
  - 宣纸护眼（`#FAF7F0`）/ 素白（`#FFFFFF`）/ 暗夜墨色（`#1A1A1A`）三套主题，通过 `@capacitor/status-bar` 实时同步系统状态栏颜色。
  - 针对 OriginOS、ColorOS、HyperOS 等国产系统优化单一主滚动区、非侵入式滚动失效手势补偿、全屏长表单设置页与备用上下翻页按钮。
  - 适配刘海屏与底部手势条安全区（`env(safe-area-inset-*)`），监听安卓物理/手势返回键，完全离线零多余权限。

## 本地开发预览

```bash
npm install
npm run dev
```

## 本地构建 Android APK

### 前置环境
- Node.js >= 20
- JDK 17（`JAVA_HOME` 已配置）
- Android SDK（`ANDROID_HOME` 已配置，建议安装 Android Studio）

### 方式一：命令行直接打包 Debug APK

```bash
# 1. 构建前端并同步到 Android 原生工程
npm run build
npx cap sync android

# 2. 使用 Gradle 编译 Debug APK
cd android
./gradlew assembleDebug
```

Windows PowerShell 下执行：

```powershell
cd android
.\gradlew.bat assembleDebug
```

编译产物位于：
`android/app/build/outputs/apk/debug/app-debug.apk`

### 方式二：使用 Android Studio 打包（Debug / 签名 Release APK）

```bash
npm run build
npx cap sync android
npx cap open android
```

在 Android Studio 中等待 Gradle Sync 完成后，选择菜单 **Build → Build Bundle(s) / APK(s) → Build APK(s)** 或 **Generate Signed Bundle / APK** 即可导出安装包。

## 云端自动打包（GitHub Actions）

项目已内置 `.github/workflows/build-apk.yml`。将代码推送至 GitHub 仓库的 `main` / `master` 分支，或在 GitHub 仓库的 **Actions → Build Android APK** 页面点击 **Run workflow**，等待约 2～3 分钟即可在 Artifacts 中直接下载 `yiguwen-reader-debug-apk`。
