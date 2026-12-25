![Knafeh · كنافة · Une touche de douceur pour la nuit](../images/knafeh.png)

[English](../README.md) &ensp; [العربية](ar.md) &ensp; [Українська](uk.md) &ensp; [简体中文](zh-CN.md) &ensp; [Español](es.md) &ensp; [Português (Brasil)](pt-BR.md) &ensp; [日本語](ja.md) &ensp; **Français** &ensp; [Türkçe](tr.md)

**Knafeh** est un thème sombre aux tons chauds pour Visual Studio Code. Sa palette s’inspire de la pâtisserie du même nom, avec sa croûte dorée, son fromage de Naplouse et ses éclats de pistache.

**[Installer Knafeh depuis le Marketplace de VS Code](https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh)** &ensp; [Open VSX](https://open-vsx.org/extension/knafeh/knafeh) &ensp; [Aperçu du thème](https://knafeh.dev/fr/)

Knafeh ne modifie que les couleurs. L’extension n’exécute aucun code et ne collecte aucune donnée. [Voir le manifeste de l’extension](https://github.com/far-ouq/knafeh/blob/main/vscode/package.json)

![Fonction TypeScript qui découpe le gâteau en parts et alterne les pistaches et les pétales de rose](../images/typescript.png)

## Activer Knafeh

Dans la palette de commandes, lancez **Preferences: Color Theme**, puis choisissez **Knafeh**. Les captures d’écran utilisent JetBrains Mono. Vous conservez votre police et vos icônes de fichiers.

**Installation hors ligne :** Téléchargez le fichier `.vsix` sur la [page des versions de Knafeh](https://github.com/far-ouq/knafeh/releases/latest). Exécutez **Extensions: Install from VSIX...**, puis sélectionnez le fichier. Les mises à jour sont disponibles sur la même page.

## La palette

Sur un fond gris anthracite, les types apparaissent en rose, les fonctions en cyan et les chaînes de caractères en vert pistache. Les nombres sont dorés et les mots-clés bleus. Quand vous sélectionnez du code, les couleurs de la syntaxe restent visibles sur le fond ambré.

![Crème, ambre, or, pistache, cyan, bleu cobalt, rose et rouge braise](../images/palette.png)

## Terminal et comparaison de fichiers

Les 16 couleurs ANSI du terminal reprennent la même palette. Dans la vue de comparaison, les ajouts apparaissent en vert et les suppressions en rouge braise.

![Code CSS et deux rangées de couleurs ANSI dans le terminal intégré, normales et vives](../images/terminal.png)

## Modifier le thème

Le thème utilise la palette **Clear**. Nous conservons **Blend** et **Original** à titre de comparaison. L’extension ajoute uniquement **Knafeh** à la liste des thèmes.

Modifiez `palette.json` ou `vscode.mjs`, puis exécutez ces commandes à la racine du dépôt. Seul Node.js est nécessaire pour générer le thème.

```sh
node build.mjs
node build.mjs --check
code --extensionDevelopmentPath="$PWD/vscode"
```

Choisissez **Knafeh** dans la fenêtre de développement. La vérification compare le thème généré aux fichiers sources et mesure le contraste du texte de l’interface, de la coloration syntaxique et des couleurs du terminal.

## Licence

Création : Knafeh contributors. La licence MIT couvre le thème, la palette, le code et le texte de la documentation. L’illustration de la pâtisserie et le logo ont leurs propres conditions d’utilisation. Si vous adaptez le thème à une autre application, utilisez vos propres illustrations et votre propre logo.
