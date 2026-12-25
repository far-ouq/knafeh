![Knafeh · كنافة · 给夜色添一点甜](../images/knafeh.png)

[English](../README.md) &ensp; [العربية](ar.md) &ensp; [Українська](uk.md) &ensp; **简体中文** &ensp; [Español](es.md) &ensp; [Português (Brasil)](pt-BR.md) &ensp; [日本語](ja.md) &ensp; [Français](fr.md) &ensp; [Türkçe](tr.md)

**Knafeh** 是一款暖色调的 Visual Studio Code 深色主题。配色灵感来自同名甜点：金黄的酥皮、温热的纳布卢斯奶酪和撒在上面的开心果碎。

**[从 VS Code 扩展市场安装 Knafeh](https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh)** &ensp; [Open VSX](https://open-vsx.org/extension/knafeh/knafeh) &ensp; [预览主题](https://knafeh.dev/zh-CN/)

Knafeh 只更改颜色，不运行扩展代码，也不收集数据。 [查看扩展清单](https://github.com/far-ouq/knafeh/blob/main/vscode/package.json)

![TypeScript 函数把一盘甜点切成小块，交替点缀开心果和玫瑰花瓣](../images/typescript.png)

## 启用 Knafeh

打开命令面板，运行 **首选项: 颜色主题**，然后选择 **Knafeh**。截图使用 JetBrains Mono 字体。主题不会更改你的字体或文件图标。

**离线安装：** 从 [Knafeh 发布页](https://github.com/far-ouq/knafeh/releases/latest)下载 `.vsix` 文件，运行 **Extensions: Install from VSIX...** 并选择该文件。后续更新也请从同一页面下载。

## 配色

在暖炭灰色背景上，类型用玫瑰色，函数用青色，字符串用开心果绿。数字是金色，关键字是蓝色。选中代码时，琥珀色底纹不会盖住语法高亮。

![奶油白、琥珀色、金色、开心果绿、青色、钴蓝色、玫瑰色和炭火红](../images/palette.png)

## 终端与差异视图

终端的 16 种 ANSI 颜色与编辑器采用同一套配色。比较文件时，绿色表示新增内容，炭火红表示删除的内容。

![CSS 代码和集成终端中的两组 ANSI 颜色：标准色和亮色](../images/terminal.png)

## 修改主题

主题使用 **Clear** 配色。**Blend** 和 **Original** 仅供对比，主题选择器中只有 **Knafeh** 一个选项。

修改 `palette.json` 或 `vscode.mjs`，然后在仓库根目录运行以下命令。构建只需要 Node.js，无需安装第三方依赖。

```sh
node build.mjs
node build.mjs --check
code --extensionDevelopmentPath="$PWD/vscode"
```

在开发窗口中选择 **Knafeh**。检查命令会核对生成的主题与源文件是否一致，并测试界面文字、语法高亮和终端颜色的对比度。

## 许可

作者：Knafeh contributors。主题、配色、源代码和文档文字采用 MIT 许可证。甜点插画和字标另有使用条款。移植主题时，请使用自己的插画和标识。
