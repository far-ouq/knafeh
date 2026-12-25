![Knafeh · كنافة · Geceye biraz tat](../images/knafeh.png)

[English](../README.md) &ensp; [العربية](ar.md) &ensp; [Українська](uk.md) &ensp; [简体中文](zh-CN.md) &ensp; [Español](es.md) &ensp; [Português (Brasil)](pt-BR.md) &ensp; [日本語](ja.md) &ensp; [Français](fr.md) &ensp; **Türkçe**

**Knafeh**, Visual Studio Code için sıcak tonlarda koyu bir temadır. Renklerini künefenin altın sarısı kabuğundan, Nablus peynirinden ve üzerine serpilen Antep fıstığından alır.

**[Knafeh’i VS Code Marketplace’ten yükleyin](https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh)** &ensp; [Open VSX](https://open-vsx.org/extension/knafeh/knafeh) &ensp; [Temayı önizleyin](https://knafeh.dev/tr/)

Knafeh yalnızca renkleri değiştirir. Eklenti kod çalıştırmaz ve veri toplamaz. [Eklenti bildirim dosyasını inceleyin](https://github.com/far-ouq/knafeh/blob/main/vscode/package.json)

![Tepsideki tatlıyı dilimleyip dilimleri sırayla fıstık ve gül yapraklarıyla süsleyen TypeScript işlevi](../images/typescript.png)

## Knafeh’i etkinleştirme

Komut paletini açın, **Preferences: Color Theme** komutunu çalıştırın ve **Knafeh**’i seçin. Ekran görüntülerinde JetBrains Mono kullandık. Tema, yazı tipinizi ve dosya simgelerinizi değiştirmez.

**Çevrimdışı kurulum:** [Knafeh sürümleri](https://github.com/far-ouq/knafeh/releases/latest) sayfasından `.vsix` dosyasını indirin. **Extensions: Install from VSIX...** komutunu çalıştırıp dosyayı seçin. Güncellemeleri de aynı sayfadan indirin.

## Renk paleti

Koyu gri zemin üzerinde türler gül rengi, işlevler camgöbeği, metin dizeleri ise fıstık yeşili renktedir. Sayılar altın sarısı, anahtar sözcükler mavidir. Kodu seçtiğinizde söz dizimi renkleri kehribar rengi zeminde görünür kalır.

![Krem, kehribar, altın sarısı, fıstık yeşili, camgöbeği, kobalt mavisi, gül rengi ve kor kırmızısı](../images/palette.png)

## Terminal ve dosya karşılaştırma

Terminalin 16 ANSI rengi aynı paleti kullanır. Dosyaları karşılaştırırken eklenen bölümler yeşil, silinenler kor kırmızısı görünür.

![CSS kodu ve tümleşik terminalde iki sıra halinde görünen normal ve parlak ANSI renkleri](../images/terminal.png)

## Temayı düzenleme

Tema **Clear** paletini kullanır. **Blend** ve **Original** yalnızca karşılaştırma içindir. Uzantı, tema listesine yalnızca **Knafeh**’i ekler.

`palette.json` veya `vscode.mjs` dosyasını düzenleyin ve deponun kök dizininde şu komutları çalıştırın. Temayı oluşturmak için yalnızca Node.js gerekir.

```sh
node build.mjs
node build.mjs --check
code --extensionDevelopmentPath="$PWD/vscode"
```

Geliştirme penceresinde **Knafeh**’i seçin. Denetim komutu, oluşturulan temayı kaynak dosyalarla karşılaştırır ve arayüz metninin, söz diziminin ve terminal renklerinin karşıtlığını ölçer.

## Lisans

Hazırlayan: Knafeh contributors. MIT lisansı temayı, renk paletini, kaynak kodunu ve belge metinlerini kapsar. Künefe çizimi ve logo için ayrı koşullar geçerlidir. Temayı başka bir uygulamaya uyarlarken kendi çizimlerinizi ve logonuzu kullanın.
