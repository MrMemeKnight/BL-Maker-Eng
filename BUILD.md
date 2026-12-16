# BL Maker 1.4.0 · 开源整理版

非官方 Android 模组编辑器。独立于 Bunny Loader、tModLoader 和 Re-Logic。代码基于 1.4.0，使用仓库根目录 MIT 许可；第三方代码、数据和资源除外。不是原发布 APK 的逐字节复刻。

## 构建测试版

Linux + JDK 17、Python 3、Android SDK Platform 34 与 Build Tools 34.0.0。设置 ANDROID_HOME，仓库根目录运行 `bash build-android.sh`。输出 `build/BL-Maker-test.apk`。每次构建生成临时测试签名，不能覆盖原版或其他构建；不要为装测试版直接卸载原应用，先导出所有工程。正式发布请自行配置独立的长期签名流程，绝不要提交签名文件、密码、个人配置或构建目录。

GitHub Actions：将 android-ci.yml 的内容复制到 `.github/workflows/android.yml`。在 Actions 中手动运行 Build Android，完成后下载 Artifacts。此文件放在根目录不会自动运行。

## 项目结构

为便于手机批量上传，源码平铺在仓库根目录，脚本仅收集显式列出的文件。Main.java 为 Android WebView 外壳；index.html、app.js 和 work.js 为离线工程管理；studio.js、puzzle.js、generate.js、importer.js 实现积木、C# 转换与源码编辑；api.js、audio.js、paint.js、idpicker.js 为接口和素材工具。catalog.js、vanilla.js、soundids.js 为运行时使用的预生成索引。编辑器导出 .bl 源码包，游戏运行与编译需另装 Bunny Loader。

## 与原版的差异

不分发游戏、加载器、DLL、原始 ID 文档、原版音频、原示例资源包及发布密钥。示例由 make-example.py 生成，使用简易占位图，不含完整示例模板；首页背景使用项目图标。删去长篇效果与用途说明。可在本地放入自己有权使用的 ExampleMod.bl 覆盖基础模板，不要未经授权提交。Demo 模板仅用于编辑器演示，游戏中使用前请按物品和帧布局更换贴图。

## 第三方说明

- Blockly 11.2.2 及语言包、界面媒体：Apache-2.0，见 apache.txt，https://github.com/google/blockly 。
- web-tree-sitter 0.20.8 运行时（JS/WASM）及 C# 语法（预编译 WASM）：见 tree-license.txt、grammar.txt；https://github.com/tree-sitter/tree-sitter 和 https://github.com/tree-sitter/tree-sitter-c-sharp 。
- fflate、Lucide 图标：见 fflate.txt、lucide.txt。相关预编译库以原许可分发。
- API 与 ID 对照表用于互操作，依据 Bunny Loader 接口及 Terraria ID 清单整理。名称、商标等归相应权利人，非本项目 MIT 授权内容。音效索引参考 https://terraria.wiki.gg/wiki/Sound_IDs 。如要加入第三方说明文字或素材，请先核实授权和署名要求。
