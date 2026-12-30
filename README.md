<a href="https://knowprashant.vercel.app"><img src="assets/readme/sky.webp" width="100%" alt="The name Prashant written in cloud across a blue sky."></a>

I build AI models at Consica Labs, and apps of my own. On [my site](https://knowprashant.vercel.app) you can write a word in the sky and Glyph, my handwriting model, will read it.

[Email](mailto:prashantchataut8@gmail.com) · [Instagram](https://instagram.com/prashantchataut_)

### Glyph

A model that reads Nepali and English, printed or handwritten. It's 9 MB, so it runs in a browser tab and your pages never leave it. Built with Nikit Hamal at Consica Labs.

[Try it on a page](https://prashantchataut.github.io/ocr/) · [Model card](https://huggingface.co/NikitHamal/glyph-ocr) · [Source](https://github.com/prashantchataut/ocr)

<br>

<img src="assets/readme/kairos.webp" align="right" width="36%" alt="A blue mailbox above the clouds at dusk, with a sealed letter inside.">

### Kairos

An Android app with a word and a thought for each day, chosen from what you save and skip. You can also write letters to yourself and pick the day they open.

[Watch the film](https://drive.google.com/file/d/1_NoA7pZXYgWQ87At6mw-GQxNafWlFywB/view?usp=sharing) · [Source](https://github.com/prashantchataut/Kairos)

<br clear="both">

<img src="assets/readme/apex.webp" align="right" width="36%" alt="A phone running Apex LLM, standing on the summit of a mountain.">

### Apex LLM

Runs language models on an Android phone with no connection. It makes PDFs and PowerPoint files too, and takes your own key if you want a cloud model. The core is Rust.

[Website](https://prashantchataut.github.io/apex-llm-android/) · [Download](https://github.com/prashantchataut/apex-llm-android/releases/latest) · [Source](https://github.com/prashantchataut/apex-llm-android)

<br clear="both">

<img src="assets/readme/luminos.webp" align="right" width="36%" alt="Block hills and trees in morning sun, made of coloured tiles.">

### Luminos

A light Minecraft launcher written in Rust. It has its own Fabric client, a Modrinth mod library, a HUD editor and a wardrobe for skins and capes.

[Website](https://prashantchataut.github.io/Luminos/) · [Source](https://github.com/prashantchataut/Luminos)

<br clear="both">

<img src="assets/readme/retra.webp" align="right" width="36%" alt="Mochi, a round pink fruit, jumping out of a lilac handheld that is running Mochi Hop.">

### Retra

A Game Boy Advance emulator for Android. I wrote the C++ core, a ROM patcher, and Mochi Hop, the game that comes with it. Still in development.

[Source](https://github.com/prashantchataut/Retra)

<br clear="both">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/nebians-dark.webp">
  <img src="assets/readme/nebians.webp" align="right" width="36%" alt="An engraving of an open book on a stack of books, with loose notes around it.">
</picture>

### NEBians

Notes, textbooks, past papers and a forum for students and teachers, on the web and Android. I'm one of its developers.

[Website](https://nebians.consica.com.np/) · [Google Play](https://play.google.com/store/apps/details?id=com.neb.ians)

<br clear="both">

<img src="assets/readme/glamo.webp" align="right" width="36%" alt="Three lipsticks in pink light.">

### Glamo Nepal

Client work for a cosmetics shop. I built the online store, the till they use at the counter, and the admin that runs both.

[Website](https://www.glamonepal.com/)

<br clear="both">

### This repo

The source of [knowprashant.vercel.app](https://knowprashant.vercel.app), in Next.js and TypeScript. The scenes are modelled in Blender by [`art/scenes.py`](art/scenes.py) and finished by [`art/compose.py`](art/compose.py). The spray, tiles and engraving are drawn in the browser by WebGL shaders.

```bash
npm install
npm run dev
```
