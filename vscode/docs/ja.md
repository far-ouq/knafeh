![Knafeh · كنافة · 夜に、ひとさじの甘さを](../images/knafeh.png)

[English](../README.md) &ensp; [العربية](ar.md) &ensp; [Українська](uk.md) &ensp; [简体中文](zh-CN.md) &ensp; [Español](es.md) &ensp; [Português (Brasil)](pt-BR.md) &ensp; **日本語** &ensp; [Français](fr.md) &ensp; [Türkçe](tr.md)

**Knafeh** は Visual Studio Code 向けの暖かみのあるダークテーマです。きつね色の生地とナブルシチーズの層に刻んだピスタチオを散らしたお菓子、クナーファの色を取り入れました。

**[VS Code Marketplace から Knafeh をインストール](https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh)** &ensp; [Open VSX](https://open-vsx.org/extension/knafeh/knafeh) &ensp; [テーマをプレビュー](https://knafeh.dev/ja/)

Knafeh が変更するのは色だけです。拡張機能のコードを実行したり、データを収集したりすることはありません。 [拡張機能のマニフェストを見る](https://github.com/far-ouq/knafeh/blob/main/vscode/package.json)

![お菓子を切り分け、ピスタチオとバラを交互に飾る TypeScript の関数](../images/typescript.png)

## Knafeh を使う

コマンドパレットから **Preferences: Color Theme** を実行して **Knafeh** を選びます。画面例のフォントは JetBrains Mono です。お使いのフォントやファイルアイコンは変わりません。

**オフラインでのインストール：** [Knafeh のリリースページ](https://github.com/far-ouq/knafeh/releases/latest)から `.vsix` ファイルをダウンロードし、**Extensions: Install from VSIX...** を実行してファイルを選びます。更新版も同じページから入手できます。

## 配色

チャコールグレーの背景に、型はローズ、関数はシアン、文字列はピスタチオグリーンで表示されます。数値は金色、キーワードは青です。コードを選択しても、琥珀色の背景に構文の色が残ります。

![クリーム、琥珀、ゴールド、ピスタチオ、シアン、コバルト、ローズ、熾火色](../images/palette.png)

## ターミナルと差分表示

ターミナルの ANSI 16 色もエディターと同じ配色です。差分表示では、追加箇所が緑、削除箇所が熾火色になります。

![CSS と統合ターミナルに並んだ標準色と高輝度色の見本](../images/terminal.png)

## テーマを編集する

テーマの配色は **Clear** です。**Blend** と **Original** は比較用です。テーマの一覧に追加されるのは **Knafeh** だけです。

`palette.json` または `vscode.mjs` を編集し、リポジトリのルートで次のコマンドを実行します。ビルドに必要なのは Node.js だけです。

```sh
node build.mjs
node build.mjs --check
code --extensionDevelopmentPath="$PWD/vscode"
```

開発用ウィンドウで **Knafeh** を選びます。チェックでは生成したテーマがソースと一致するかを確認し、画面の文字、構文の色、ターミナルの各色についてコントラストを測定します。

## ライセンス

制作：Knafeh contributors。テーマ、配色、ソースコード、文書の本文には MIT ライセンスが適用されます。お菓子のイラストとロゴには別の利用条件があります。移植する際は独自のイラストとロゴをお使いください。
