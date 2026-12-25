![Knafeh · كنافة · Un toque dulce para la noche](../images/knafeh.png)

[English](../README.md) &ensp; [العربية](ar.md) &ensp; [Українська](uk.md) &ensp; [简体中文](zh-CN.md) &ensp; **Español** &ensp; [Português (Brasil)](pt-BR.md) &ensp; [日本語](ja.md) &ensp; [Français](fr.md) &ensp; [Türkçe](tr.md)

**Knafeh** es un tema oscuro de tonos cálidos para Visual Studio Code. Su paleta se inspira en el postre del mismo nombre: una corteza dorada, una capa de queso nabulsi y un puñado de pistachos.

**[Instalar Knafeh desde VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh)** &ensp; [Open VSX](https://open-vsx.org/extension/knafeh/knafeh) &ensp; [Vista previa del tema](https://knafeh.dev/es/)

Knafeh solo cambia los colores. La extensión no ejecuta código ni recopila datos. [Ver el manifiesto de la extensión](https://github.com/far-ouq/knafeh/blob/main/vscode/package.json)

![Función de TypeScript que divide una bandeja en porciones y alterna los pistachos y los pétalos de rosa](../images/typescript.png)

## Cómo activar Knafeh

Abre la paleta de comandos, ejecuta **Preferences: Color Theme** y elige **Knafeh**. En las capturas usamos JetBrains Mono. El tema conserva tu fuente y los iconos de los archivos.

**Instalación sin conexión:** Descarga el archivo `.vsix` de la [página de versiones de Knafeh](https://github.com/far-ouq/knafeh/releases/latest). Ejecuta **Extensions: Install from VSIX...** y selecciona el archivo. Descarga las actualizaciones desde esa misma página.

## La paleta

Sobre un fondo gris carbón, los tipos aparecen en color rosa, las funciones en cian y las cadenas de texto en verde pistacho. Los números son dorados y las palabras clave, azules. Al seleccionar código, el fondo ámbar deja ver los colores de la sintaxis.

![Crema, ámbar, dorado, pistacho, cian, azul cobalto, rosa y rojo brasa](../images/palette.png)

## Terminal y comparación de archivos

Los 16 colores ANSI de la terminal siguen la misma paleta. Al comparar archivos, las adiciones aparecen en verde y las eliminaciones en rojo brasa.

![Código CSS y las dos filas de colores ANSI de la terminal integrada, normales y brillantes](../images/terminal.png)

## Cómo modificar el tema

**Clear** es la paleta del tema. Conservamos **Blend** y **Original** para comparar. La extensión solo añade **Knafeh** al selector de temas.

Edita `palette.json` o `vscode.mjs` y ejecuta estos comandos desde la raíz del repositorio. Para generar el tema solo necesitas Node.js.

```sh
node build.mjs
node build.mjs --check
code --extensionDevelopmentPath="$PWD/vscode"
```

Elige **Knafeh** en la ventana de desarrollo. La comprobación compara el tema generado con los archivos de origen y mide el contraste del texto de la interfaz, la sintaxis y los colores de la terminal.

## Licencia

Autoría: Knafeh contributors. La licencia MIT cubre el tema, la paleta, el código y el texto de la documentación. La ilustración del postre y el logotipo tienen condiciones de uso propias. Si adaptas el tema a otra aplicación, usa tus propias imágenes y tu propio logotipo.
