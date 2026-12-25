![Knafeh · كنافة · Um toque de doçura para a noite](../images/knafeh.png)

[English](../README.md) &ensp; [العربية](ar.md) &ensp; [Українська](uk.md) &ensp; [简体中文](zh-CN.md) &ensp; [Español](es.md) &ensp; **Português (Brasil)** &ensp; [日本語](ja.md) &ensp; [Français](fr.md) &ensp; [Türkçe](tr.md)

**Knafeh** é um tema escuro de tons quentes para o Visual Studio Code. A paleta vem da sobremesa de mesmo nome, com massa dourada, uma camada de queijo nabulsi e pistache picado por cima.

**[Instalar o Knafeh pelo VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh)** &ensp; [Open VSX](https://open-vsx.org/extension/knafeh/knafeh) &ensp; [Visualizar o tema](https://knafeh.dev/pt-BR/)

O Knafeh só muda as cores. A extensão não executa código nem coleta dados. [Ver o manifesto da extensão](https://github.com/far-ouq/knafeh/blob/main/vscode/package.json)

![Função em TypeScript que corta o doce em pedaços e alterna a cobertura entre pistache e pétalas de rosa](../images/typescript.png)

## Como ativar o Knafeh

Abra a paleta de comandos, execute **Preferences: Color Theme** e selecione **Knafeh**. As capturas de tela usam JetBrains Mono. O tema mantém sua fonte e os ícones dos arquivos.

**Instalação offline:** Baixe o arquivo `.vsix` na [página de versões do Knafeh](https://github.com/far-ouq/knafeh/releases/latest). Execute **Extensions: Install from VSIX...** e selecione o arquivo. Baixe as atualizações na mesma página.

## Paleta de cores

Sobre o fundo cinza-carvão, os tipos aparecem em tom de rosa, as funções em ciano e as strings em verde-pistache. Os números são dourados e as palavras-chave, azuis. Ao selecionar um trecho, você ainda vê as cores da sintaxe sobre o fundo âmbar.

![Creme, âmbar, dourado, pistache, ciano, azul-cobalto, rosa e vermelho brasa](../images/palette.png)

## Terminal e comparação de arquivos

As 16 cores ANSI do terminal seguem a mesma paleta. Ao comparar arquivos, você vê em verde o que foi adicionado e em vermelho brasa o que foi removido.

![Código CSS e as duas linhas de cores ANSI do terminal integrado, normais e brilhantes](../images/terminal.png)

## Como modificar o tema

O tema usa a paleta **Clear**. Mantemos **Blend** e **Original** apenas para comparação. A extensão adiciona somente **Knafeh** à lista de temas.

Edite `palette.json` ou `vscode.mjs` e execute os comandos abaixo na raiz do repositório. Para gerar o tema, você só precisa do Node.js.

```sh
node build.mjs
node build.mjs --check
code --extensionDevelopmentPath="$PWD/vscode"
```

Selecione **Knafeh** na janela de desenvolvimento. A verificação compara o tema gerado com os arquivos de origem e mede o contraste do texto da interface, da sintaxe e das cores do terminal.

## Licença

Autoria: Knafeh contributors. A licença MIT cobre o tema, a paleta, o código e o texto da documentação. A ilustração do doce e o logotipo têm condições de uso próprias. Se adaptar o tema para outro aplicativo, use sua própria arte e seu próprio logotipo.
